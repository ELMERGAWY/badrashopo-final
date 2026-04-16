import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Clock, CheckCircle, MapPin, Stethoscope, UserCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const BookingTracker = () => {
  const { token } = useParams();
  const { t, lang } = useLanguage();
  const [appointment, setAppointment] = useState<any>(null);
  const [clinic, setClinic] = useState<any>(null);
  const [queueInfo, setQueueInfo] = useState({ ahead: 0, estimatedWait: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (token) fetchBooking(); }, [token]);

  useEffect(() => {
    if (!appointment?.clinic_id) return;
    const channel = supabase
      .channel(`track-${token}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "appointments", filter: `clinic_id=eq.${appointment.clinic_id}` }, () => fetchBooking())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [appointment?.clinic_id]);

  const fetchBooking = async () => {
    const { data: apt } = await supabase.from("appointments").select("*").eq("tracking_token", token!).single();
    if (!apt) { setLoading(false); return; }
    setAppointment(apt);

    const { data: cl } = await supabase.from("clinics").select("*").eq("id", apt.clinic_id).single();
    setClinic(cl);

    const { data: allApts } = await supabase.from("appointments").select("*")
      .eq("clinic_id", apt.clinic_id).eq("appointment_date", apt.appointment_date)
      .in("status", ["booked", "checked_in", "in_progress"])
      .order("queue_number", { ascending: true });

    const ahead = (allApts || []).filter(a => a.queue_number < apt.queue_number && a.status !== "completed" && a.status !== "cancelled" && a.status !== "skipped").length;
    setQueueInfo({ ahead, estimatedWait: ahead * (cl?.slot_duration_minutes || 15) });
    setLoading(false);
  };

  const handleCheckIn = async () => {
    const { error } = await supabase.from("appointments").update({ status: "checked_in", checked_in_at: new Date().toISOString() }).eq("id", appointment.id);
    if (error) return toast.error(t.clinics.errorOccurred);
    toast.success(t.clinics.checkInSuccess);
    fetchBooking();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">{t.loading}</div>;
  if (!appointment) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">{t.clinics.notFound}</div>;

  const statusLabels: Record<string, { label: string; color: string }> = {
    booked: { label: t.clinics.waitingForArrival, color: "bg-secondary text-secondary-foreground" },
    checked_in: { label: t.clinics.waitingInQueue, color: "bg-primary/10 text-primary" },
    in_progress: { label: t.clinics.inExam, color: "bg-accent/20 text-accent" },
    completed: { label: t.clinics.done, color: "bg-muted text-muted-foreground" },
    cancelled: { label: t.clinics.cancelled, color: "bg-destructive/10 text-destructive" },
    skipped: { label: t.clinics.skipped, color: "bg-destructive/10 text-destructive" },
  };

  const status = statusLabels[appointment.status] || statusLabels.booked;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="bg-card rounded-2xl border border-border p-6 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <Stethoscope className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-black text-foreground">{clinic?.name}</h1>
          {clinic?.specialty && <p className="text-accent font-semibold">{clinic.specialty}</p>}
          {clinic?.address && <p className="text-sm text-muted-foreground flex items-center justify-center gap-1"><MapPin className="w-4 h-4" /> {clinic.address}</p>}
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">{t.clinics.queuePosition}</p>
            <p className="text-5xl font-black text-primary">#{appointment.queue_number}</p>
          </div>
          <div className={`text-center py-3 rounded-xl font-bold ${status.color}`}>
            {status.label}
          </div>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? "التاريخ" : "Date"}</p>
              <p className="font-bold text-foreground">{appointment.appointment_date}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{lang === "ar" ? "الموعد" : "Time"}</p>
              <p className="font-bold text-foreground">{appointment.appointment_time}</p>
            </div>
          </div>
        </div>

        {["booked", "checked_in"].includes(appointment.status) && (
          <div className="bg-card rounded-2xl border border-border p-6 space-y-3 text-center">
            <Clock className="w-8 h-8 text-accent mx-auto" />
            <p className="text-sm text-muted-foreground">{t.clinics.patientsAhead}</p>
            <p className="text-3xl font-black text-foreground">{queueInfo.ahead}</p>
            <p className="text-sm text-muted-foreground">{t.clinics.estimatedWait}: <strong className="text-foreground">~{queueInfo.estimatedWait} {t.clinics.minutes}</strong></p>
          </div>
        )}

        {appointment.status === "booked" && (
          <Button onClick={handleCheckIn} size="lg" className="w-full h-14 text-lg font-bold bg-gradient-gold text-accent-foreground shadow-gold gap-2">
            <UserCheck className="w-6 h-6" />
            {t.clinics.checkIn}
          </Button>
        )}

        {appointment.status === "completed" && (
          <div className="bg-card rounded-2xl border-2 border-accent p-6 text-center space-y-2">
            <CheckCircle className="w-12 h-12 text-accent mx-auto" />
            <p className="font-bold text-foreground">{t.clinics.bookingSuccessDesc}</p>
            <p className="text-sm text-muted-foreground">{t.clinics.thankYou}</p>
          </div>
        )}

        <p className="text-xs text-center text-muted-foreground">{t.clinics.autoUpdate}</p>
      </div>
    </div>
  );
};

export default BookingTracker;
