import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Car, MapPin, Calendar, Fuel, Gauge, Crown, Plus, X, Save } from "lucide-react";

interface Vehicle {
  id: string;
  title: string;
  description: string | null;
  type: string;
  price: number;
  brand: string | null;
  model: string | null;
  year: number | null;
  mileage: number | null;
  fuel_type: string | null;
  location: string | null;
  image_url: string | null;
  zone: string | null;
  is_premium: boolean;
  user_id: string;
}

const VehiclesPage = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "sale" | "rent">("all");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", type: "sale", price: "", brand: "", model: "", year: "", mileage: "", fuel_type: "", location: "" });

  useEffect(() => { fetchVehicles(); }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    const { data } = await supabase.from("vehicles").select("*").order("created_at", { ascending: false });
    setVehicles((data as Vehicle[]) || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!user) { toast.error("سجّل دخول أولاً"); return; }
    if (!form.title.trim() || !form.price) { toast.error("أدخل العنوان والسعر"); return; }
    setSaving(true);

    const { error } = await supabase.from("vehicles").insert({
      user_id: user.id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      type: form.type,
      price: parseInt(form.price),
      brand: form.brand.trim() || null,
      model: form.model.trim() || null,
      year: form.year ? parseInt(form.year) : null,
      mileage: form.mileage ? parseInt(form.mileage) : null,
      fuel_type: form.fuel_type.trim() || null,
      location: form.location.trim() || null,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("تم نشر الإعلان. رسوم النشر: 500 ج.م لأول 3 إعلانات");
      setShowForm(false);
      setForm({ title: "", description: "", type: "sale", price: "", brand: "", model: "", year: "", mileage: "", fuel_type: "", location: "" });
      fetchVehicles();
    }
    setSaving(false);
  };

  const filtered = filter === "all" ? vehicles : vehicles.filter(v => v.type === filter);

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground">السيارات</h1>
            {user && (
              <Button onClick={() => setShowForm(!showForm)} size="sm" className="bg-gradient-teal text-primary-foreground">
                <Plus className="w-4 h-4 ml-1" /> أضف إعلان
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">رسوم النشر: 500 ج.م لأول 3 إعلانات سيارات</p>
          <div className="flex gap-2">
            {(["all", "sale", "rent"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}>
                {f === "all" ? "الكل" : f === "sale" ? "للبيع" : "للإيجار"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="container py-4">
          <div className="bg-card rounded-2xl border border-border p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">إعلان سيارة جديد</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <input placeholder="عنوان الإعلان *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            <textarea placeholder="وصف السيارة" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="w-full px-4 py-2 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="sale">للبيع</option>
                <option value="rent">للإيجار</option>
              </select>
              <input placeholder="السعر *" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="الماركة" value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <input placeholder="الموديل" value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input placeholder="السنة" type="number" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <input placeholder="الكيلومترات" type="number" value={form.mileage} onChange={e => setForm(f => ({ ...f, mileage: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <input placeholder="نوع الوقود" value={form.fuel_type} onChange={e => setForm(f => ({ ...f, fuel_type: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <input placeholder="الموقع" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            <Button onClick={handleSubmit} disabled={saving} className="w-full bg-gradient-teal text-primary-foreground font-bold">
              <Save className="w-4 h-4 ml-1" /> {saving ? "جاري النشر..." : "نشر الإعلان"}
            </Button>
          </div>
        </div>
      )}

      {/* Vehicles Grid */}
      <div className="container py-6">
        {loading ? (
          <div className="flex items-center justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(v => (
              <div key={v.id} className="rounded-2xl bg-card border border-border overflow-hidden hover:shadow-card hover:border-primary/20 transition-all duration-300">
                <div className="relative h-44 bg-muted flex items-center justify-center">
                  {v.image_url ? <img src={v.image_url} alt="" className="w-full h-full object-cover" /> : <Car className="w-12 h-12 text-muted-foreground/20" />}
                  {v.is_premium && (
                    <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground text-[10px] font-bold border-0 gap-1"><Crown className="w-3 h-3" />مميز</Badge>
                  )}
                  <Badge className={`absolute top-2 right-2 text-[10px] font-bold border-0 ${v.type === "sale" ? "bg-primary text-primary-foreground" : "bg-success text-success-foreground"}`}>
                    {v.type === "sale" ? "للبيع" : "للإيجار"}
                  </Badge>
                </div>
                <div className="p-4 space-y-3">
                  <h3 className="font-bold text-foreground">{v.title}</h3>
                  {v.location && <div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3.5 h-3.5" />{v.location}</div>}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    {v.brand && <span>{v.brand} {v.model}</span>}
                    {v.year && <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{v.year}</span>}
                    {v.mileage && <span className="flex items-center gap-1"><Gauge className="w-3.5 h-3.5" />{v.mileage.toLocaleString()} كم</span>}
                    {v.fuel_type && <span className="flex items-center gap-1"><Fuel className="w-3.5 h-3.5" />{v.fuel_type}</span>}
                  </div>
                  <div className="pt-2 border-t border-border">
                    <span className="text-lg font-bold text-primary">{v.price.toLocaleString("ar-EG")} ج.م</span>
                    {v.type === "rent" && <span className="text-xs text-muted-foreground"> / شهرياً</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16">
            <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد إعلانات سيارات حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehiclesPage;
