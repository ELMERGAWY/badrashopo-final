import { useState, useEffect } from "react";
import { Stethoscope, UserCheck, UserX, Play, CheckCircle, Clock, MessageCircle, FileText, Plus, Save, X, UserPlus, SkipForward } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const ClinicDashboard = () => {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const dayLabels = t.days;
  const [clinics, setClinics] = useState<any[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string>("");
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(true);
  const [editingHours, setEditingHours] = useState(false);
  const [workingHours, setWorkingHours] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"queue" | "records">("queue");
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [recordForm, setRecordForm] = useState({ patient_name: "", patient_phone: "", diagnosis: "", prescription: "", notes: "", conditions: "" });
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [selectedAppointmentForRecord, setSelectedAppointmentForRecord] = useState<string | null>(null);
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [walkInForm, setWalkInForm] = useState({ patient_name: "", patient_phone: "" });

  useEffect(() => { if (user) fetchClinics(); }, [user]);
  useEffect(() => { if (selectedClinic && selectedDate) fetchAppointments(); }, [selectedClinic, selectedDate]);
  useEffect(() => { if (selectedClinic) fetchMedicalRecords(); }, [selectedClinic]);

  useEffect(() => {
    if (!selectedClinic) return;
    const channel = supabase.channel(`dash-${selectedClinic}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "appointments", filter: `clinic_id=eq.${selectedClinic}` }, () => fetchAppointments())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selectedClinic, selectedDate]);

  const fetchClinics = async () => {
    const { data } = await supabase.from("clinics").select("*").eq("user_id", user!.id);
    setClinics(data || []);
    if (data?.length) {
      setSelectedClinic(data[0].id);
      setWorkingHours((data[0] as any).working_hours || []);
    }
    setLoading(false);
  };

  const fetchAppointments = async () => {
    const { data } = await supabase.from("appointments").select("*")
      .eq("clinic_id", selectedClinic).eq("appointment_date", selectedDate)
      .order("queue_number", { ascending: true });
    setAppointments(data || []);
  };

  const fetchMedicalRecords = async () => {
    const { data } = await (supabase.from("medical_records") as any).select("*")
      .eq("clinic_id", selectedClinic)
      .order("created_at", { ascending: false });
    setMedicalRecords(data || []);
  };

  const updateStatus = async (id: string, status: string) => {
    const updates: any = { status };
    if (status === "checked_in") updates.checked_in_at = new Date().toISOString();
    if (status === "completed") updates.completed_at = new Date().toISOString();
    const { error } = await supabase.from("appointments").update(updates).eq("id", id);
    if (error) return toast.error(t.clinics.errorOccurred);
    toast.success(t.clinics.statusUpdated);
    fetchAppointments();
  };

  // Hybrid queue: priority for checked_in (present in clinic), then booked
  const callNext = () => {
    const current = appointments.find(a => a.status === "in_progress");
    const checkedIn = appointments.filter(a => a.status === "checked_in");
    const waiting = appointments.filter(a => a.status === "booked");
    const next = checkedIn[0] || waiting[0];
    if (current) updateStatus(current.id, "completed");
    if (next) {
      setTimeout(() => {
        updateStatus(next.id, "in_progress");
        // Send WhatsApp notification
        if (next.patient_phone) {
          const clinic = clinics.find(c => c.id === selectedClinic);
          const phone = next.patient_phone.startsWith("0") ? "2" + next.patient_phone : next.patient_phone;
          const msg = encodeURIComponent(`🏥 ${lang === "ar" ? "دورك جاي دلوقتي!" : "It's your turn now!"}\n${clinic?.name || ""}\n${lang === "ar" ? "استعد للدخول - أنت المريض التالي 🔔" : "Get ready - you're next! 🔔"}`);
          window.open(`https://wa.me/${phone}?text=${msg}`, "_blank");
        }
        // Notify remaining patients about their position
        notifyWaitingPatients(next.id);
      }, 300);
    } else toast.info(t.clinics.noWaiting);
  };

  const notifyWaitingPatients = async (excludeId: string) => {
    const clinic = clinics.find(c => c.id === selectedClinic);
    const remaining = appointments.filter(a => 
      a.id !== excludeId && 
      ["booked", "checked_in"].includes(a.status) && 
      a.patient_phone
    );
    // Send in-app notifications for all waiting patients
    for (let i = 0; i < remaining.length; i++) {
      const p = remaining[i];
      const ahead = i;
      const estimatedMin = ahead * (clinic?.slot_duration_minutes || 15);
      // Insert in-app notification
      if (p.booked_by) {
        await supabase.from("notifications").insert({
          user_id: p.booked_by,
          title: lang === "ar" ? `⏳ تحديث الدور - ${clinic?.name}` : `⏳ Queue Update - ${clinic?.name}`,
          body: lang === "ar" 
            ? `أمامك ${ahead} مريض، الوقت المتوقع ~${estimatedMin} دقيقة` 
            : `${ahead} patients ahead, estimated wait ~${estimatedMin} min`,
          type: "queue_update",
          metadata: { clinic_id: selectedClinic, ahead, estimated_minutes: estimatedMin } as any,
        });
      }
    }
  };

  // Skip absent patient (didn't show up)
  const skipPatient = async (id: string) => {
    const { error } = await supabase.from("appointments").update({ status: "skipped" }).eq("id", id);
    if (error) return toast.error(t.clinics.errorOccurred);
    toast.success(t.clinics.skipped);
    fetchAppointments();
  };

  // Add walk-in patient (manual booking by receptionist)
  const addWalkIn = async () => {
    if (!walkInForm.patient_name.trim()) return toast.error(t.clinics.patientNameRequired);
    const clinic = clinics.find(c => c.id === selectedClinic);
    const booked = appointments.filter(a => !["cancelled", "skipped"].includes(a.status));
    const queue = booked.length + 1;
    const dayHours = getWorkingHoursForDate(selectedDate);
    const [startH, startM] = (dayHours.start || "09:00").split(":").map(Number);
    const totalMinutes = (startH * 60 + startM) + (booked.length * (clinic?.slot_duration_minutes || 15));
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const time = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

    const { error } = await supabase.from("appointments").insert({
      clinic_id: selectedClinic,
      patient_name: walkInForm.patient_name.trim(),
      patient_phone: walkInForm.patient_phone.trim() || null,
      appointment_date: selectedDate,
      appointment_time: time,
      queue_number: queue,
      status: "checked_in", // Walk-ins are already present
      checked_in_at: new Date().toISOString(),
      booked_by: null,
    });
    if (error) return toast.error(t.clinics.errorOccurred);
    toast.success(t.clinics.walkInAdded);
    setShowWalkIn(false);
    setWalkInForm({ patient_name: "", patient_phone: "" });
    fetchAppointments();
  };

  const getWorkingHoursForDate = (date: string) => {
    const clinic = clinics.find(c => c.id === selectedClinic);
    if (!clinic?.working_hours) return { start: "09:00", end: "17:00", enabled: true };
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const dayName = days[new Date(date + "T00:00:00").getDay()];
    const hours = (clinic.working_hours as any[]).find((h: any) => h.day === dayName);
    return hours || { start: "09:00", end: "17:00", enabled: true };
  };

  const saveWorkingHours = async () => {
    const { error } = await supabase.from("clinics").update({ working_hours: workingHours } as any).eq("id", selectedClinic);
    if (error) return toast.error(t.clinics.errorOccurred);
    toast.success(t.clinics.hoursSaved);
    setEditingHours(false);
    fetchClinics();
  };

  const sendWhatsApp = (appointment: any, message: string) => {
    if (!appointment.patient_phone) return toast.error(lang === "ar" ? "لا يوجد رقم هاتف" : "No phone number");
    const phone = appointment.patient_phone.startsWith("0") ? "2" + appointment.patient_phone : appointment.patient_phone;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const openRecordForAppointment = (appointment: any) => {
    setSelectedAppointmentForRecord(appointment.id);
    setRecordForm({
      patient_name: appointment.patient_name,
      patient_phone: appointment.patient_phone || "",
      diagnosis: "", prescription: "", notes: "", conditions: "",
    });
    const existing = medicalRecords.find((r: any) => r.appointment_id === appointment.id);
    if (existing) {
      setEditingRecordId(existing.id);
      setRecordForm({
        patient_name: existing.patient_name,
        patient_phone: existing.patient_phone || "",
        diagnosis: existing.diagnosis || "",
        prescription: existing.prescription || "",
        notes: existing.notes || "",
        conditions: (existing.conditions || []).join(", "),
      });
    } else {
      setEditingRecordId(null);
    }
    setShowRecordForm(true);
  };

  const saveRecord = async () => {
    if (!recordForm.patient_name.trim()) return toast.error(t.clinics.patientNameRequired);
    const payload: any = {
      clinic_id: selectedClinic,
      patient_name: recordForm.patient_name.trim(),
      patient_phone: recordForm.patient_phone.trim() || null,
      diagnosis: recordForm.diagnosis.trim() || null,
      prescription: recordForm.prescription.trim() || null,
      notes: recordForm.notes.trim() || null,
      conditions: recordForm.conditions.split(",").map(c => c.trim()).filter(Boolean),
      appointment_id: selectedAppointmentForRecord,
      created_by: user!.id,
    };

    if (editingRecordId) {
      const { error } = await (supabase.from("medical_records") as any).update(payload).eq("id", editingRecordId);
      if (error) return toast.error(error.message);
      toast.success(t.clinics.recordUpdated);
    } else {
      const { error } = await (supabase.from("medical_records") as any).insert(payload);
      if (error) return toast.error(error.message);
      toast.success(t.clinics.recordSaved);
    }
    setShowRecordForm(false);
    setEditingRecordId(null);
    fetchMedicalRecords();
  };

  if (loading) return <div className="container py-12 text-center text-muted-foreground">{t.loading}</div>;
  if (clinics.length === 0) return <div className="container py-12 text-center text-muted-foreground">{t.clinics.noClinicYet}</div>;

  const currentPatient = appointments.find(a => a.status === "in_progress");
  const waitingCount = appointments.filter(a => ["booked", "checked_in"].includes(a.status)).length;
  const completedCount = appointments.filter(a => a.status === "completed").length;
  const selectedClinicData = clinics.find(c => c.id === selectedClinic);

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      booked: t.clinics.booked, checked_in: t.clinics.checkedIn, in_progress: t.clinics.inProgress,
      completed: t.clinics.done, cancelled: t.clinics.cancelled, skipped: t.clinics.skipped,
    };
    return map[status] || status;
  };

  return (
    <div className="container py-6 space-y-6 max-w-3xl pb-20 lg:pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
          <Stethoscope className="w-7 h-7 text-primary" /> {t.clinics.dashboard}
        </h1>
        <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-auto" />
      </div>

      {clinics.length > 1 && (
        <div className="flex gap-2">
          {clinics.map(c => (
            <Button key={c.id} variant={selectedClinic === c.id ? "default" : "outline"} size="sm" onClick={() => { setSelectedClinic(c.id); setWorkingHours((c as any).working_hours || []); }} className="rounded-full">{c.name}</Button>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={() => setActiveTab("queue")} className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab === "queue" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{t.clinics.queue}</button>
        <button onClick={() => setActiveTab("records")} className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab === "records" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{t.clinics.medicalRecords} ({medicalRecords.length})</button>
      </div>

      {activeTab === "queue" && (
        <>
          {/* Working Hours */}
          <div className="bg-card rounded-2xl border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-foreground">{t.clinics.workingHours}</h2>
              <Button size="sm" variant={editingHours ? "default" : "outline"} onClick={() => editingHours ? saveWorkingHours() : setEditingHours(true)}>
                {editingHours ? t.save : t.edit}
              </Button>
            </div>
            {editingHours ? (
              <div className="space-y-2">
                {workingHours.map((h: any, idx: number) => (
                  <div key={h.day} className="flex items-center gap-2">
                    <label className="flex items-center gap-2 min-w-[80px]">
                      <input type="checkbox" checked={h.enabled} onChange={e => setWorkingHours(prev => prev.map((p, i) => i === idx ? { ...p, enabled: e.target.checked } : p))} className="rounded" />
                      <span className="text-sm text-foreground">{(dayLabels as any)[h.day]}</span>
                    </label>
                    {h.enabled && (
                      <>
                        <Input type="time" value={h.start} onChange={e => setWorkingHours(prev => prev.map((p, i) => i === idx ? { ...p, start: e.target.value } : p))} className="w-28 text-sm" />
                        <span className="text-muted-foreground text-xs">→</span>
                        <Input type="time" value={h.end} onChange={e => setWorkingHours(prev => prev.map((p, i) => i === idx ? { ...p, end: e.target.value } : p))} className="w-28 text-sm" />
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1">
                {workingHours.map((h: any) => (
                  <div key={h.day} className={`text-xs px-2 py-1 rounded ${h.enabled ? "text-foreground" : "text-muted-foreground line-through"}`}>
                    {(dayLabels as any)[h.day]}: {h.enabled ? `${h.start} - ${h.end}` : t.clinics.closed}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <Clock className="w-6 h-6 text-accent mx-auto mb-1" />
              <p className="text-2xl font-black text-foreground">{waitingCount}</p>
              <p className="text-xs text-muted-foreground">{t.clinics.waiting}</p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <Play className="w-6 h-6 text-primary mx-auto mb-1" />
              <p className="text-2xl font-black text-foreground">{currentPatient ? `#${currentPatient.queue_number}` : "-"}</p>
              <p className="text-xs text-muted-foreground">{t.clinics.current}</p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4 text-center">
              <CheckCircle className="w-6 h-6 text-success mx-auto mb-1" />
              <p className="text-2xl font-black text-foreground">{completedCount}</p>
              <p className="text-xs text-muted-foreground">{t.clinics.completed}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button onClick={callNext} size="lg" className="flex-1 h-14 text-lg font-bold bg-gradient-gold text-accent-foreground shadow-gold gap-2">
              <Play className="w-6 h-6" /> {t.clinics.nextPatient}
            </Button>
            <Button onClick={() => setShowWalkIn(true)} size="lg" variant="outline" className="h-14 gap-2">
              <UserPlus className="w-5 h-5" /> {t.clinics.addWalkIn}
            </Button>
          </div>

          {/* Appointments */}
          <div className="space-y-3">
            <h2 className="font-bold text-foreground">{t.clinics.todayAppointments} ({appointments.length})</h2>
            {appointments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">{t.clinics.noAppointments}</p>
            ) : appointments.map(a => (
              <div key={a.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                a.status === "in_progress" ? "bg-accent/10 border-accent/30" :
                a.status === "completed" ? "bg-muted border-border opacity-60" :
                a.status === "checked_in" ? "bg-primary/5 border-primary/20" :
                a.status === "skipped" ? "bg-destructive/5 border-destructive/20 opacity-50" :
                a.status === "cancelled" ? "bg-destructive/5 border-destructive/20 opacity-50" :
                "bg-card border-border"
              }`}>
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg font-black text-primary">{a.queue_number}</span>
                  <div>
                    <p className="font-bold text-foreground">{a.patient_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.appointment_time} • {a.patient_phone || (lang === "ar" ? "بدون هاتف" : "No phone")}
                      {a.booked_by ? "" : ` • ${t.clinics.walkIn}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="h-7 px-1.5 text-primary" onClick={() => openRecordForAppointment(a)} title={t.clinics.medicalRecords}>
                    <FileText className="w-3.5 h-3.5" />
                  </Button>
                  {a.patient_phone && (
                    <Button size="sm" variant="ghost" className="h-7 px-1.5 text-success" onClick={() => sendWhatsApp(a, `🏥 ${lang === "ar" ? "تذكير بموعدك في" : "Reminder for"} ${selectedClinicData?.name}\n⏰ ${a.appointment_time}\n🔢 ${lang === "ar" ? "الدور" : "Queue"}: #${a.queue_number}`)}>
                      <MessageCircle className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  {a.status === "booked" && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(a.id, "checked_in")} className="gap-1 text-xs"><UserCheck className="w-3.5 h-3.5" /> {t.clinics.confirmArrival}</Button>
                      <Button size="sm" variant="ghost" onClick={() => skipPatient(a.id)} className="text-destructive text-xs gap-1"><SkipForward className="w-3.5 h-3.5" /></Button>
                    </>
                  )}
                  {a.status === "checked_in" && (
                    <Button size="sm" onClick={() => updateStatus(a.id, "in_progress")} className="gap-1 text-xs bg-gradient-teal text-primary-foreground"><Play className="w-3.5 h-3.5" /> {t.clinics.start}</Button>
                  )}
                  {a.status === "in_progress" && (
                    <Button size="sm" onClick={() => updateStatus(a.id, "completed")} className="gap-1 text-xs bg-accent text-accent-foreground"><CheckCircle className="w-3.5 h-3.5" /> {t.clinics.done}</Button>
                  )}
                  {(a.status === "completed" || a.status === "skipped") && <span className="text-xs text-muted-foreground">{statusLabel(a.status)}</span>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Medical Records Tab */}
      {activeTab === "records" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-foreground">{t.clinics.medicalRecords}</h2>
            <Button size="sm" onClick={() => { setShowRecordForm(true); setEditingRecordId(null); setSelectedAppointmentForRecord(null); setRecordForm({ patient_name: "", patient_phone: "", diagnosis: "", prescription: "", notes: "", conditions: "" }); }}>
              <Plus className="w-4 h-4 ml-1" /> {t.clinics.newRecord}
            </Button>
          </div>

          {medicalRecords.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">{t.clinics.noRecords}</p>
          ) : medicalRecords.map((r: any) => (
            <div key={r.id} className="bg-card rounded-2xl border border-border p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-foreground">{r.patient_name}</p>
                  <p className="text-xs text-muted-foreground">{r.patient_phone || "—"} • {new Date(r.created_at).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US")}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => {
                  setEditingRecordId(r.id);
                  setSelectedAppointmentForRecord(r.appointment_id);
                  setRecordForm({
                    patient_name: r.patient_name,
                    patient_phone: r.patient_phone || "",
                    diagnosis: r.diagnosis || "",
                    prescription: r.prescription || "",
                    notes: r.notes || "",
                    conditions: (r.conditions || []).join(", "),
                  });
                  setShowRecordForm(true);
                }} className="text-xs">{t.edit}</Button>
              </div>
              {r.conditions?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {r.conditions.map((c: string, i: number) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px] font-medium">{c}</span>
                  ))}
                </div>
              )}
              {r.diagnosis && <p className="text-sm text-foreground"><span className="font-medium">{t.clinics.diagnosis}:</span> {r.diagnosis}</p>}
              {r.prescription && <p className="text-sm text-foreground"><span className="font-medium">{t.clinics.prescription}:</span> {r.prescription}</p>}
              {r.notes && <p className="text-xs text-muted-foreground">{r.notes}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Walk-In Modal */}
      {showWalkIn && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowWalkIn(false)}>
          <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground text-lg">{t.clinics.addWalkIn}</h3>
              <button onClick={() => setShowWalkIn(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <input placeholder={t.clinics.patientName + " *"} value={walkInForm.patient_name} onChange={e => setWalkInForm(f => ({ ...f, patient_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder={t.clinics.patientPhone} value={walkInForm.patient_phone} onChange={e => setWalkInForm(f => ({ ...f, patient_phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" dir="ltr" />
            <Button onClick={addWalkIn} className="w-full bg-gradient-teal text-primary-foreground font-bold">
              <UserPlus className="w-4 h-4 ml-1" /> {t.clinics.addWalkIn}
            </Button>
          </div>
        </div>
      )}

      {/* Medical Record Form Modal */}
      {showRecordForm && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowRecordForm(false)}>
          <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground text-lg">{editingRecordId ? t.clinics.editRecord : t.clinics.newRecord}</h3>
              <button onClick={() => setShowRecordForm(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <input placeholder={t.clinics.patientName + " *"} value={recordForm.patient_name} onChange={e => setRecordForm(f => ({ ...f, patient_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder={t.clinics.patientPhone} value={recordForm.patient_phone} onChange={e => setRecordForm(f => ({ ...f, patient_phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder={t.clinics.conditions + " (comma separated)"} value={recordForm.conditions} onChange={e => setRecordForm(f => ({ ...f, conditions: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            <textarea placeholder={t.clinics.diagnosis} value={recordForm.diagnosis} onChange={e => setRecordForm(f => ({ ...f, diagnosis: e.target.value }))} rows={2} className="w-full px-4 py-2 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            <textarea placeholder={t.clinics.prescription} value={recordForm.prescription} onChange={e => setRecordForm(f => ({ ...f, prescription: e.target.value }))} rows={2} className="w-full px-4 py-2 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            <textarea placeholder={t.clinics.notes} value={recordForm.notes} onChange={e => setRecordForm(f => ({ ...f, notes: e.target.value }))} rows={2} className="w-full px-4 py-2 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            <Button onClick={saveRecord} className="w-full bg-gradient-teal text-primary-foreground font-bold">
              <Save className="w-4 h-4 ml-1" /> {editingRecordId ? t.clinics.recordUpdated : t.save}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicDashboard;
