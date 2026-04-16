import { useState, useEffect } from "react";
import { Bus, MapPin, Users, Phone, Plus, CheckCircle, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

const SchoolBusPage = () => {
  const { user } = useAuth();
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showBook, setShowBook] = useState<string | null>(null);
  const [form, setForm] = useState({ bus_name: "", route_description: "", school_name: "", total_seats: 30, price_per_seat: 0, phone: "" });
  const [bookForm, setBookForm] = useState({ student_name: "", parent_phone: "" });
  const [myBookings, setMyBookings] = useState<any[]>([]);

  useEffect(() => { fetchBuses(); }, []);
  useEffect(() => { if (user) fetchMyBookings(); }, [user]);

  const fetchBuses = async () => {
    setLoading(true);
    const { data } = await (supabase.from("school_buses") as any).select("*").eq("status", "active").order("created_at", { ascending: false });
    setBuses(data || []);
    setLoading(false);
  };

  const fetchMyBookings = async () => {
    if (!user) return;
    const { data } = await (supabase.from("bus_bookings") as any).select("*, school_buses(bus_name, school_name, route_description)").eq("parent_user_id", user.id);
    setMyBookings(data || []);
  };

  const handleAdd = async () => {
    if (!user) return toast.error("سجّل دخول الأول");
    if (!form.bus_name) return toast.error("اسم الباص مطلوب");
    const { error } = await (supabase.from("school_buses") as any).insert({ ...form, user_id: user.id });
    if (error) return toast.error("حصل خطأ");
    toast.success("تم تسجيل الباص بنجاح! سيتم مراجعته من الإدارة.");
    setShowAdd(false);
    setForm({ bus_name: "", route_description: "", school_name: "", total_seats: 30, price_per_seat: 0, phone: "" });
    fetchBuses();
  };

  const handleBook = async (busId: string) => {
    if (!user) return toast.error("سجّل دخول الأول");
    if (!bookForm.student_name) return toast.error("اسم الطالب مطلوب");
    
    // Get current bookings count for seat number
    const { count } = await (supabase.from("bus_bookings") as any).select("id", { count: "exact" }).eq("bus_id", busId).neq("status", "cancelled");
    const bus = buses.find(b => b.id === busId);
    if (bus && count && count >= bus.total_seats) return toast.error("الباص ممتلئ");

    const { error } = await (supabase.from("bus_bookings") as any).insert({
      bus_id: busId,
      parent_user_id: user.id,
      student_name: bookForm.student_name,
      parent_phone: bookForm.parent_phone,
      seat_number: (count || 0) + 1,
    });
    if (error) return toast.error("حصل خطأ في الحجز");
    toast.success("تم حجز المقعد! في انتظار تأكيد السائق.");
    setShowBook(null);
    setBookForm({ student_name: "", parent_phone: "" });
    fetchMyBookings();
  };

  return (
    <div className="container py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">🚌 توصيل المدارس</h1>
          <p className="text-muted-foreground text-sm">احجز مقعد لابنك في أقرب باص مدرسة</p>
        </div>
        {user && (
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogTrigger asChild>
              <Button className="gap-1.5 bg-gradient-teal text-primary-foreground"><Plus className="w-4 h-4" /> سجّل باص</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>تسجيل باص مدرسة</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <Input placeholder="اسم الباص / السائق" value={form.bus_name} onChange={e => setForm(p => ({ ...p, bus_name: e.target.value }))} />
                <Input placeholder="اسم المدرسة" value={form.school_name} onChange={e => setForm(p => ({ ...p, school_name: e.target.value }))} />
                <Input placeholder="وصف الخط (من ... إلى ...)" value={form.route_description} onChange={e => setForm(p => ({ ...p, route_description: e.target.value }))} />
                <Input type="number" placeholder="عدد المقاعد" value={form.total_seats} onChange={e => setForm(p => ({ ...p, total_seats: parseInt(e.target.value) || 30 }))} />
                <Input type="number" placeholder="سعر المقعد شهرياً (جنيه)" value={form.price_per_seat} onChange={e => setForm(p => ({ ...p, price_per_seat: parseInt(e.target.value) || 0 }))} />
                <Input placeholder="رقم الهاتف" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                <p className="text-xs text-muted-foreground">* يتطلب موافقة الإدارة + رسوم تسجيل 500 جنيه لأول مرة (تُجدد شهرياً)</p>
                <Button onClick={handleAdd} className="w-full bg-gradient-teal text-primary-foreground font-bold">تسجيل الباص</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* My Bookings */}
      {myBookings.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-bold text-foreground">حجوزاتي</h2>
          {myBookings.map((b: any) => (
            <div key={b.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-foreground">{b.student_name}</p>
                <p className="text-sm text-muted-foreground">{b.school_buses?.bus_name} — {b.school_buses?.school_name}</p>
                <p className="text-xs text-muted-foreground">مقعد #{b.seat_number}</p>
              </div>
              <div className="text-center">
                {b.confirmed_by_driver ? (
                  <span className="px-3 py-1 rounded-full bg-success/10 text-success text-xs font-bold flex items-center gap-1"><CheckCircle className="w-3 h-3" /> مؤكد</span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold flex items-center gap-1"><Clock className="w-3 h-3" /> في الانتظار</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-center text-muted-foreground py-12">جارٍ التحميل...</p>
      ) : buses.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">لا توجد باصات متاحة حالياً</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {buses.map((bus: any) => (
            <div key={bus.id} className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bus className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{bus.bus_name}</h3>
                  {bus.school_name && <p className="text-sm text-accent font-semibold">{bus.school_name}</p>}
                </div>
              </div>
              {bus.route_description && <p className="text-sm text-muted-foreground flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {bus.route_description}</p>}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1"><Users className="w-4 h-4" /> {bus.total_seats} مقعد</span>
                {bus.price_per_seat > 0 && <span className="font-bold text-foreground">{bus.price_per_seat} ج.م/شهر</span>}
              </div>
              {bus.phone && <p className="text-sm text-muted-foreground flex items-center gap-1.5"><Phone className="w-4 h-4" /> {bus.phone}</p>}
              
              <Dialog open={showBook === bus.id} onOpenChange={(open) => setShowBook(open ? bus.id : null)}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-gradient-gold text-accent-foreground font-bold">احجز مقعد</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>حجز مقعد في {bus.bus_name}</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <Input placeholder="اسم الطالب *" value={bookForm.student_name} onChange={e => setBookForm(p => ({ ...p, student_name: e.target.value }))} />
                    <Input placeholder="رقم ولي الأمر" value={bookForm.parent_phone} onChange={e => setBookForm(p => ({ ...p, parent_phone: e.target.value }))} />
                    <p className="text-xs text-muted-foreground">سيتم تأكيد الحجز من قبل السائق</p>
                    <Button onClick={() => handleBook(bus.id)} className="w-full bg-gradient-teal text-primary-foreground font-bold">تأكيد الحجز</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchoolBusPage;
