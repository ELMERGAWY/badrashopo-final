import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Stethoscope, FlaskConical, MapPin, Clock, Phone, Calendar, CheckCircle, Home as HomeIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const ClinicPage = () => {
  const { clinicId } = useParams();
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const dayLabels = t.days;
  const [clinic, setClinic] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [form, setForm] = useState({ patient_name: "", patient_phone: "", patient_email: "" });
  const [booking, setBooking] = useState(false);
  const [bookedToken, setBookedToken] = useState<string | null>(null);
  const [bookingType, setBookingType] = useState<"clinic" | "home_visit">("clinic");

  useEffect(() => { if (clinicId) fetchClinic(); }, [clinicId]);
  useEffect(() => { if (clinicId && selectedDate) fetchAppointments(); }, [clinicId, selectedDate]);

  useEffect(() => {
    if (!clinicId) return;
    const channel = supabase
      .channel(`appointments-${clinicId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "appointments", filter: `clinic_id=eq.${clinicId}` }, () => fetchAppointments())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [clinicId, selectedDate]);

  const fetchClinic = async () => {
    const { data } = await supabase.from("clinics").select("*").eq("id", clinicId).single();
    setClinic(data);
    setLoading(false);
  };

  const fetchAppointments = async () => {
    const { data } = await supabase.from("appointments").select("*")
      .eq("clinic_id", clinicId!).eq("appointment_date", selectedDate)
      .order("queue_number", { ascending: true });
    setAppointments(data || []);
  };

  const getWorkingHoursForDate = (date: string) => {
    if (!clinic?.working_hours) return { start: "09:00", end: "17:00", enabled: true };
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const dayName = days[new Date(date + "T00:00:00").getDay()];
    const hours = (clinic.working_hours as any[]).find((h: any) => h.day === dayName);
    return hours || { start: "09:00", end: "17:00", enabled: true };
  };

  const getNextSlot = () => {
    if (!clinic) return { time: "09:00", queue: 1, available: false };
    const dayHours = getWorkingHoursForDate(selectedDate);
    if (!dayHours.enabled) return { time: "", queue: 0, available: false };

    const booked = appointments.filter(a => !["cancelled", "skipped"].includes(a.status));
    const queue = booked.length + 1;
    const [startH, startM] = dayHours.start.split(":").map(Number);
    const [endH, endM] = dayHours.end.split(":").map(Number);
    const totalMinutes = (startH * 60 + startM) + (booked.length * clinic.slot_duration_minutes);
    const endMinutes = endH * 60 + endM;
    
    if (totalMinutes >= endMinutes) return { time: "", queue, available: false };
    
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return { time: `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`, queue, available: true };
  };

  const handleBook = async () => {
    if (!form.patient_name) return toast.error(t.clinics.patientNameRequired);
    const slot = getNextSlot();
    if (!slot.available) return toast.error(t.clinics.fullToday);
    
    setBooking(true);
    const { data, error } = await supabase.from("appointments").insert({
      clinic_id: clinicId,
      patient_name: form.patient_name,
      patient_phone: form.patient_phone,
      patient_email: form.patient_email,
      appointment_date: selectedDate,
      appointment_time: slot.time,
      queue_number: slot.queue,
      booked_by: user?.id || null,
      notes: bookingType === "home_visit" ? "home_visit" : null,
    }).select("tracking_token").single();

    if (error) { toast.error(t.clinics.bookingError); setBooking(false); return; }
    setBookedToken(data.tracking_token);
    
    if (form.patient_phone) {
      const homeVisitText = bookingType === "home_visit" ? (lang === "ar" ? "\n🏠 زيارة منزلية" : "\n🏠 Home Visit") : "";
      const whatsappMsg = encodeURIComponent(`✅ ${lang === "ar" ? "تم حجز موعدك في" : "Appointment booked at"} ${clinic.name}\n📅 ${lang === "ar" ? "التاريخ" : "Date"}: ${selectedDate}\n⏰ ${lang === "ar" ? "الوقت" : "Time"}: ${slot.time}\n🔢 ${lang === "ar" ? "رقم الدور" : "Queue #"}: ${slot.queue}${homeVisitText}\n🔗 ${lang === "ar" ? "تابع حجزك" : "Track booking"}: ${window.location.origin}/booking/${data.tracking_token}`);
      const phone = form.patient_phone.startsWith("0") ? "2" + form.patient_phone : form.patient_phone;
      window.open(`https://wa.me/${phone}?text=${whatsappMsg}`, "_blank");
    }
    
    toast.success(`${t.clinics.bookingSuccess} ${lang === "ar" ? "رقم الدور" : "Queue #"}: ${slot.queue}`);
    setForm({ patient_name: "", patient_phone: "", patient_email: "" });
    fetchAppointments();
    setBooking(false);
  };

  if (loading) return <div className="container py-12 text-center text-muted-foreground">{t.loading}</div>;
  if (!clinic) return <div className="container py-12 text-center text-muted-foreground">{t.clinics.clinicNotFound}</div>;

  const nextSlot = getNextSlot();
  const currentPatient = appointments.find(a => a.status === "in_progress");
  const waitingList = appointments.filter(a => ["booked", "checked_in"].includes(a.status));
  const dayHours = getWorkingHoursForDate(selectedDate);

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      booked: t.clinics.booked, checked_in: t.clinics.checkedIn, in_progress: t.clinics.inProgress,
      completed: t.clinics.done, cancelled: t.clinics.cancelled, skipped: t.clinics.skipped,
    };
    return map[status] || status;
  };

  return (
    <div className="container py-6 space-y-6 max-w-2xl">
      {/* Clinic Info */}
      <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            {clinic.type === "lab" ? <FlaskConical className="w-8 h-8 text-primary" /> : <Stethoscope className="w-8 h-8 text-primary" />}
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground">{clinic.name}</h1>
            {clinic.specialty && <p className="text-accent font-semibold">{clinic.specialty}</p>}
          </div>
        </div>
        {clinic.address && <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="w-4 h-4" /> {clinic.address}</p>}
        {clinic.phone && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="w-4 h-4" /> {clinic.phone}</p>}
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="w-4 h-4" /> {t.clinics.examDuration}: {clinic.slot_duration_minutes} {t.clinics.minutes}</p>
        
        {(clinic as any).home_visits_enabled && (
          <div className="text-sm font-semibold px-3 py-2 rounded-xl bg-primary/10 text-primary flex items-center gap-2">
            <HomeIcon className="w-4 h-4" />
            {t.clinics.homeVisitAvailable} {(clinic as any).home_visit_price ? `— ${(clinic as any).home_visit_price} ${t.currency}` : ""}
          </div>
        )}

        {/* Working Hours */}
        {clinic.working_hours && (
          <div className="space-y-2">
            <p className="text-sm font-bold text-foreground">{t.clinics.workingHours}:</p>
            <div className="grid grid-cols-2 gap-1">
              {(clinic.working_hours as any[]).map((h: any) => (
                <div key={h.day} className={`text-xs px-2 py-1 rounded ${h.enabled ? "text-foreground" : "text-muted-foreground line-through"}`}>
                  {(dayLabels as any)[h.day]}: {h.enabled ? `${h.start} - ${h.end}` : t.clinics.closed}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Queue Status */}
      <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
        <h2 className="font-bold text-lg text-foreground">{t.clinics.queueStatus}</h2>
        {currentPatient ? (
          <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
            <p className="text-sm text-muted-foreground">{t.clinics.currentPatient}</p>
            <p className="font-bold text-foreground text-lg">{t.clinics.queuePosition}#{currentPatient.queue_number}</p>
          </div>
        ) : (
          <p className="text-muted-foreground">{t.clinics.noCurrentPatient}</p>
        )}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-black text-foreground">{waitingList.length}</p>
            <p className="text-xs text-muted-foreground">{t.clinics.waiting}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-foreground">~{waitingList.length * clinic.slot_duration_minutes} {lang === "ar" ? "د" : "m"}</p>
            <p className="text-xs text-muted-foreground">{t.clinics.estimatedWait}</p>
          </div>
        </div>
      </div>

      {/* Booking Form */}
      <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
        <h2 className="font-bold text-lg text-foreground flex items-center gap-2"><Calendar className="w-5 h-5 text-primary" /> {t.clinics.bookAppointment}</h2>
        
        {/* Booking type toggle */}
        {(clinic as any).home_visits_enabled && (
          <div className="flex gap-2">
            <Button size="sm" variant={bookingType === "clinic" ? "default" : "outline"} onClick={() => setBookingType("clinic")} className="rounded-full">
              {t.clinics.onlineBooking}
            </Button>
            <Button size="sm" variant={bookingType === "home_visit" ? "default" : "outline"} onClick={() => setBookingType("home_visit")} className="rounded-full gap-1">
              <HomeIcon className="w-3.5 h-3.5" /> {t.clinics.homeVisit}
              {(clinic as any).home_visit_price ? ` — ${(clinic as any).home_visit_price} ${t.currency}` : ""}
            </Button>
          </div>
        )}

        <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
        
        {!dayHours.enabled ? (
          <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-center">
            <p className="font-bold text-destructive">{t.clinics.clinicClosed}</p>
            <p className="text-sm text-muted-foreground">{t.clinics.chooseDifferentDay}</p>
          </div>
        ) : !nextSlot.available ? (
          <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 text-center">
            <p className="font-bold text-accent">{t.clinics.fullToday}</p>
            <p className="text-sm text-muted-foreground">{t.clinics.tryDifferentDay}</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{t.clinics.nextAvailableSlot}: <strong className="text-foreground">{nextSlot.time}</strong> — {t.clinics.queuePosition}#{nextSlot.queue}</p>
            <Input placeholder={t.clinics.patientName + " *"} value={form.patient_name} onChange={e => setForm(p => ({ ...p, patient_name: e.target.value }))} />
            <Input placeholder={t.clinics.phoneForWhatsApp} value={form.patient_phone} onChange={e => setForm(p => ({ ...p, patient_phone: e.target.value }))} />
            <Input placeholder={t.clinics.patientEmail} value={form.patient_email} onChange={e => setForm(p => ({ ...p, patient_email: e.target.value }))} />
            <Button onClick={handleBook} disabled={booking} className="w-full bg-gradient-gold text-accent-foreground font-bold h-12">
              {booking ? t.clinics.booking : `${t.clinics.bookNow} — ${t.clinics.queuePosition}#${nextSlot.queue}`}
            </Button>
          </>
        )}
      </div>

      {/* Booking confirmation */}
      {bookedToken && (
        <div className="bg-card rounded-2xl border-2 border-accent p-6 space-y-3 text-center">
          <CheckCircle className="w-12 h-12 text-accent mx-auto" />
          <h3 className="font-bold text-lg text-foreground">{t.clinics.bookingSuccess}</h3>
          <p className="text-sm text-muted-foreground">{t.clinics.trackingLink}:</p>
          <div className="bg-muted rounded-xl p-3 text-xs break-all text-foreground">
            {window.location.origin}/booking/{bookedToken}
          </div>
          <div className="flex gap-2 justify-center">
            <Button size="sm" variant="outline" onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/booking/${bookedToken}`);
              toast.success(t.clinics.linkCopied);
            }}>{t.clinics.copyLink}</Button>
          </div>
        </div>
      )}

      {/* Queue list */}
      {appointments.length > 0 && (
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h2 className="font-bold text-lg text-foreground">{t.clinics.waitingList}</h2>
          <div className="space-y-2">
            {appointments.filter(a => !["cancelled", "skipped"].includes(a.status)).map(a => (
              <div key={a.id} className={`flex items-center justify-between p-3 rounded-xl border ${
                a.status === "in_progress" ? "bg-accent/10 border-accent/30" :
                a.status === "completed" ? "bg-muted border-border opacity-60" :
                a.status === "checked_in" ? "bg-primary/5 border-primary/20" :
                "bg-card border-border"
              }`}>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">{a.queue_number}</span>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{a.patient_name}</p>
                    <p className="text-xs text-muted-foreground">{a.appointment_time}</p>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  a.status === "in_progress" ? "bg-accent/20 text-accent" :
                  a.status === "completed" ? "bg-muted text-muted-foreground" :
                  a.status === "checked_in" ? "bg-primary/10 text-primary" :
                  "bg-secondary text-secondary-foreground"
                }`}>
                  {statusLabel(a.status)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicPage;
