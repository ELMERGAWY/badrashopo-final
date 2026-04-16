import { useState, useEffect } from "react";
import { Stethoscope, FlaskConical, MapPin, Clock, Plus, Home as HomeIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const defaultWorkingHours = [
  { day: "saturday", start: "09:00", end: "17:00", enabled: true },
  { day: "sunday", start: "09:00", end: "17:00", enabled: true },
  { day: "monday", start: "09:00", end: "17:00", enabled: true },
  { day: "tuesday", start: "09:00", end: "17:00", enabled: true },
  { day: "wednesday", start: "09:00", end: "17:00", enabled: true },
  { day: "thursday", start: "09:00", end: "14:00", enabled: true },
  { day: "friday", start: "00:00", end: "00:00", enabled: false },
];

const ClinicsPage = () => {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const dayLabels = t.days;
  const [clinics, setClinics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", type: "doctor", specialty: "", address: "", phone: "", description: "", slot_duration_minutes: 15, home_visits_enabled: false, home_visit_price: 0 });
  const [workingHours, setWorkingHours] = useState(defaultWorkingHours);

  useEffect(() => { fetchClinics(); }, [filter]);

  const fetchClinics = async () => {
    setLoading(true);
    let q = supabase.from("clinics").select("*").eq("status", "active");
    if (filter === "doctor") q = q.eq("type", "doctor");
    else if (filter === "lab") q = q.eq("type", "lab");
    else if (filter === "home_visit") q = q.eq("home_visits_enabled", true);
    const { data } = await q.order("created_at", { ascending: false });
    setClinics(data || []);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!user) return toast.error(t.clinics.loginFirst);
    if (!form.name) return toast.error(t.clinics.clinicNameRequired);
    const { error } = await supabase.from("clinics").insert({ ...form, user_id: user.id, working_hours: workingHours } as any);
    if (error) return toast.error(t.clinics.errorOccurred);
    toast.success(t.clinics.clinicAdded);
    setShowAdd(false);
    setForm({ name: "", type: "doctor", specialty: "", address: "", phone: "", description: "", slot_duration_minutes: 15, home_visits_enabled: false, home_visit_price: 0 });
    setWorkingHours(defaultWorkingHours);
    fetchClinics();
  };

  const updateHour = (idx: number, field: string, value: any) => {
    setWorkingHours(prev => prev.map((h, i) => i === idx ? { ...h, [field]: value } : h));
  };

  const getTodayStatus = (clinic: any) => {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const today = days[new Date().getDay()];
    const hours = clinic.working_hours as any[];
    if (!hours) return null;
    const todayHours = hours.find((h: any) => h.day === today);
    if (!todayHours?.enabled) return t.clinics.closedToday;
    return `${todayHours.start} - ${todayHours.end}`;
  };

  const filters = [
    { id: "all", label: t.clinics.all },
    { id: "doctor", label: t.clinics.doctors },
    { id: "lab", label: t.clinics.labs },
    { id: "home_visit", label: t.clinics.homeVisit },
  ];

  return (
    <div className="container py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">{t.clinics.title}</h1>
          <p className="text-muted-foreground text-sm">{t.clinics.subtitle}</p>
        </div>
        {user && (
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogTrigger asChild>
              <Button className="gap-1.5 bg-gradient-teal text-primary-foreground"><Plus className="w-4 h-4" /> {t.clinics.addClinic}</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{t.clinics.addClinicOrLab}</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <Input placeholder={t.clinics.clinicName} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">{t.clinics.doctorClinic}</SelectItem>
                    <SelectItem value="lab">{t.clinics.lab}</SelectItem>
                    <SelectItem value="home_visit_only">{t.clinics.homeVisitDoctor}</SelectItem>
                  </SelectContent>
                </Select>
                <Input placeholder={t.clinics.specialty} value={form.specialty} onChange={e => setForm(p => ({ ...p, specialty: e.target.value }))} />
                <Input placeholder={t.clinics.address} value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
                <Input placeholder={t.clinics.phone} value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">{t.clinics.slotDuration}</label>
                  <Input type="number" value={form.slot_duration_minutes} onChange={e => setForm(p => ({ ...p, slot_duration_minutes: parseInt(e.target.value) || 15 }))} />
                </div>

                {/* Home Visits */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={form.home_visits_enabled} onChange={e => setForm(p => ({ ...p, home_visits_enabled: e.target.checked }))} className="rounded" />
                    <span className="text-sm font-bold text-foreground">{t.clinics.homeVisitEnabled}</span>
                  </label>
                  {form.home_visits_enabled && (
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">{t.clinics.homeVisitPrice} ({t.currency})</label>
                      <Input type="number" value={form.home_visit_price} onChange={e => setForm(p => ({ ...p, home_visit_price: parseInt(e.target.value) || 0 }))} />
                      <p className="text-xs text-muted-foreground mt-1">{t.clinics.homeVisitCommission}</p>
                    </div>
                  )}
                </div>

                {/* Working Hours */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-foreground block">{t.clinics.workingHours}</label>
                  {workingHours.map((h, idx) => (
                    <div key={h.day} className="flex items-center gap-2">
                      <label className="flex items-center gap-2 min-w-[80px]">
                        <input type="checkbox" checked={h.enabled} onChange={e => updateHour(idx, "enabled", e.target.checked)} className="rounded" />
                        <span className="text-sm text-foreground">{(dayLabels as any)[h.day]}</span>
                      </label>
                      {h.enabled && (
                        <>
                          <Input type="time" value={h.start} onChange={e => updateHour(idx, "start", e.target.value)} className="w-28 text-sm" />
                          <span className="text-muted-foreground text-xs">{t.clinics.to}</span>
                          <Input type="time" value={h.end} onChange={e => updateHour(idx, "end", e.target.value)} className="w-28 text-sm" />
                        </>
                      )}
                    </div>
                  ))}
                </div>

                <Button onClick={handleAdd} className="w-full bg-gradient-teal text-primary-foreground font-bold">{t.add}</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        {filters.map(f => (
          <Button key={f.id} variant={filter === f.id ? "default" : "outline"} size="sm" onClick={() => setFilter(f.id)} className="rounded-full">{f.label}</Button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground py-12">{t.loading}</p>
      ) : clinics.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">{t.clinics.noClinic}</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clinics.map(c => (
            <Link key={c.id} to={`/clinic/${c.id}`} className="bg-card rounded-2xl border border-border p-5 space-y-3 hover:shadow-card transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  {c.type === "lab" ? <FlaskConical className="w-6 h-6 text-primary" /> : <Stethoscope className="w-6 h-6 text-primary" />}
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{c.name}</h3>
                  {c.specialty && <p className="text-sm text-accent font-semibold">{c.specialty}</p>}
                </div>
              </div>
              {c.address && <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="w-4 h-4" /> {c.address}</div>}
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="w-4 h-4" /> {t.clinics.examDuration}: {c.slot_duration_minutes} {t.clinics.minutes}</div>
              {(c as any).home_visits_enabled && (
                <div className="text-xs font-semibold px-2 py-1 rounded-full inline-block bg-primary/10 text-primary">
                  {t.clinics.homeVisitAvailable} {(c as any).home_visit_price ? `— ${(c as any).home_visit_price} ${t.currency}` : ""}
                </div>
              )}
              {getTodayStatus(c) && (
                <div className={`text-xs font-semibold px-2 py-1 rounded-full inline-block ${getTodayStatus(c) === t.clinics.closedToday ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>
                  {getTodayStatus(c) === t.clinics.closedToday ? `🔴 ${t.clinics.closedToday}` : `🟢 ${getTodayStatus(c)}`}
                </div>
              )}
              <Button className="w-full bg-gradient-teal text-primary-foreground font-bold">{t.clinics.bookAppointment}</Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClinicsPage;
