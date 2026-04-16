import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Navigate } from "react-router-dom";
import { Wrench, Plus, Save, X, Trash2, Image, Package, Clock, CheckCircle, XCircle } from "lucide-react";

const pricingUnits = [
  { id: "meter", ar: "بالمتر", en: "Per meter" },
  { id: "point", ar: "بالنقطة", en: "Per point" },
  { id: "daily", ar: "يومية (أجر يوم)", en: "Daily rate" },
  { id: "renovation", ar: "مرمة (لوت كامل)", en: "Renovation bundle" },
  { id: "piece", ar: "بالقطعة", en: "Per piece" },
  { id: "fixed", ar: "سعر ثابت", en: "Fixed price" },
];

const CraftsmanDashboard = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const { lang: language } = useLanguage();
  const isAr = language === "ar";
  
  const [craftsmanProfile, setCraftsmanProfile] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"profile" | "services" | "orders">("profile");

  // Profile form
  const [bio, setBio] = useState("");
  const [residenceArea, setResidenceArea] = useState("");
  const [portfolioImages, setPortfolioImages] = useState<string[]>([]);

  // Service form
  const [showAddService, setShowAddService] = useState(false);
  const [serviceForm, setServiceForm] = useState({ service_name: "", pricing_unit: "daily", price_per_unit: "", description: "" });

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    const { data: cp } = await (supabase.from("craftsman_profiles") as any)
      .select("*")
      .eq("user_id", user!.id)
      .single();
    
    if (cp) {
      setCraftsmanProfile(cp);
      setBio(cp.bio || "");
      setResidenceArea(cp.residence_area || "");
      setPortfolioImages(cp.portfolio_images || []);

      const [svcRes, ordRes] = await Promise.all([
        (supabase.from("craftsman_services") as any).select("*").eq("craftsman_id", cp.id).order("created_at", { ascending: false }),
        (supabase.from("craftsman_orders") as any).select("*").eq("craftsman_id", cp.id).order("created_at", { ascending: false }),
      ]);
      setServices(svcRes.data || []);
      setOrders(ordRes.data || []);
    }
    setLoading(false);
  };

  const saveProfile = async () => {
    if (!craftsmanProfile) return;
    const { error } = await (supabase.from("craftsman_profiles") as any)
      .update({ bio, residence_area: residenceArea, portfolio_images: portfolioImages })
      .eq("id", craftsmanProfile.id);
    if (error) return toast.error(error.message);
    toast.success(isAr ? "تم حفظ البيانات" : "Profile saved");
  };

  const uploadImage = async (file: File) => {
    if (portfolioImages.length >= 5) {
      return toast.error(isAr ? "الحد الأقصى 5 صور" : "Maximum 5 images");
    }
    const ext = file.name.split(".").pop();
    const path = `${user!.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("craftsman-portfolio").upload(path, file);
    if (error) return toast.error(error.message);
    const { data: urlData } = supabase.storage.from("craftsman-portfolio").getPublicUrl(path);
    const newImages = [...portfolioImages, urlData.publicUrl];
    setPortfolioImages(newImages);
    await (supabase.from("craftsman_profiles") as any).update({ portfolio_images: newImages }).eq("id", craftsmanProfile.id);
    toast.success(isAr ? "تم رفع الصورة" : "Image uploaded");
  };

  const removeImage = async (idx: number) => {
    const newImages = portfolioImages.filter((_, i) => i !== idx);
    setPortfolioImages(newImages);
    await (supabase.from("craftsman_profiles") as any).update({ portfolio_images: newImages }).eq("id", craftsmanProfile.id);
  };

  const addService = async () => {
    if (!serviceForm.service_name || !serviceForm.price_per_unit) return toast.error(isAr ? "أكمل البيانات" : "Complete required fields");
    const { error } = await (supabase.from("craftsman_services") as any).insert({
      craftsman_id: craftsmanProfile.id,
      service_name: serviceForm.service_name,
      pricing_unit: serviceForm.pricing_unit,
      price_per_unit: parseInt(serviceForm.price_per_unit),
      description: serviceForm.description || null,
    });
    if (error) return toast.error(error.message);
    toast.success(isAr ? "تم إضافة الخدمة" : "Service added");
    setShowAddService(false);
    setServiceForm({ service_name: "", pricing_unit: "daily", price_per_unit: "", description: "" });
    fetchData();
  };

  const deleteService = async (id: string) => {
    await (supabase.from("craftsman_services") as any).delete().eq("id", id);
    toast.success(isAr ? "تم حذف الخدمة" : "Service deleted");
    fetchData();
  };

  const handleOrder = async (orderId: string, action: "accepted" | "rejected" | "completed") => {
    await (supabase.from("craftsman_orders") as any).update({ status: action }).eq("id", orderId);
    toast.success(isAr ? "تم التحديث" : "Updated");
    fetchData();
  };

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;
  if (!craftsmanProfile) return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center space-y-4">
        <Wrench className="w-16 h-16 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground">{isAr ? "لم يتم العثور على حساب صنايعي" : "Craftsman profile not found"}</p>
      </div>
    </div>
  );

  const tabs = [
    { id: "profile" as const, label: isAr ? "بياناتي" : "My Profile" },
    { id: "services" as const, label: isAr ? `خدماتي (${services.length})` : `Services (${services.length})` },
    { id: "orders" as const, label: isAr ? `الطلبات (${orders.length})` : `Orders (${orders.length})` },
  ];

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container flex items-center gap-3">
          <Wrench className="w-6 h-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground">{isAr ? "لوحة تحكم الصنايعي" : "Craftsman Dashboard"}</h1>
          {craftsmanProfile.status === "pending" && (
            <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold">{isAr ? "في انتظار الموافقة" : "Pending Approval"}</span>
          )}
        </div>
      </div>

      <div className="container py-6 space-y-6">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === "profile" && (
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">{isAr ? "نبذة تعريفية" : "Bio"}</label>
              <textarea value={bio} onChange={e => setBio(e.target.value)} rows={4} className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground" placeholder={isAr ? "اكتب نبذة عن نفسك وخبراتك..." : "Write about yourself and your experience..."} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">{isAr ? "مكان الإقامة" : "Residence Area"}</label>
              <Input value={residenceArea} onChange={e => setResidenceArea(e.target.value)} placeholder={isAr ? "مثال: البدرشين" : "Example: Badrashin"} />
            </div>

            {/* Portfolio */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground">{isAr ? "صور مشاريع سابقة (حتى 5)" : "Portfolio Images (up to 5)"}</label>
              <div className="grid grid-cols-5 gap-2">
                {portfolioImages.map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeImage(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {portfolioImages.length < 5 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                    <Image className="w-6 h-6 text-muted-foreground" />
                    <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0])} />
                  </label>
                )}
              </div>
            </div>

            <Button onClick={saveProfile} className="bg-gradient-teal text-primary-foreground font-bold">
              <Save className="w-4 h-4 ml-1" /> {isAr ? "حفظ البيانات" : "Save Profile"}
            </Button>
          </div>
        )}

        {/* Services Tab */}
        {tab === "services" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-foreground">{isAr ? "خدماتي وأسعاري" : "My Services & Pricing"}</h2>
              <Button size="sm" onClick={() => setShowAddService(true)}><Plus className="w-4 h-4 ml-1" /> {isAr ? "إضافة خدمة" : "Add Service"}</Button>
            </div>

            {services.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">{isAr ? "لم تضف خدمات بعد" : "No services added yet"}</p>
            ) : services.map((svc: any) => (
              <div key={svc.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-foreground">{svc.service_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {pricingUnits.find(u => u.id === svc.pricing_unit)?.[isAr ? "ar" : "en"] || svc.pricing_unit} — {svc.price_per_unit} {isAr ? "ج.م" : "EGP"}
                  </p>
                  {svc.description && <p className="text-xs text-muted-foreground mt-1">{svc.description}</p>}
                </div>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteService(svc.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            {/* Add Service Modal */}
            {showAddService && (
              <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddService(false)}>
                <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-foreground">{isAr ? "إضافة خدمة" : "Add Service"}</h3>
                    <button onClick={() => setShowAddService(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
                  </div>
                  <Input placeholder={isAr ? "اسم الخدمة *" : "Service name *"} value={serviceForm.service_name} onChange={e => setServiceForm(f => ({ ...f, service_name: e.target.value }))} />
                  <select value={serviceForm.pricing_unit} onChange={e => setServiceForm(f => ({ ...f, pricing_unit: e.target.value }))} className="w-full h-10 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                    {pricingUnits.map(u => (
                      <option key={u.id} value={u.id}>{isAr ? u.ar : u.en}</option>
                    ))}
                  </select>
                  <Input type="number" placeholder={isAr ? "السعر لكل وحدة *" : "Price per unit *"} value={serviceForm.price_per_unit} onChange={e => setServiceForm(f => ({ ...f, price_per_unit: e.target.value }))} />
                  <Input placeholder={isAr ? "وصف (اختياري)" : "Description (optional)"} value={serviceForm.description} onChange={e => setServiceForm(f => ({ ...f, description: e.target.value }))} />
                  <div className="bg-muted/50 rounded-xl p-3 text-xs text-muted-foreground">
                    💡 {isAr ? "اكتب السعر بوضوح منعاً للخلاف. مثال: نقاشة بالمتر 30 ج.م، مرمة يومية 400 ج.م" : "Write clear pricing to avoid disputes. Example: Painting per meter 30 EGP, daily renovation 400 EGP"}
                  </div>
                  <Button onClick={addService} className="w-full bg-gradient-teal text-primary-foreground font-bold">
                    <Save className="w-4 h-4 ml-1" /> {isAr ? "إضافة" : "Add"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {tab === "orders" && (
          <div className="space-y-4">
            <h2 className="font-bold text-foreground">{isAr ? "الطلبات الواردة" : "Incoming Orders"}</h2>
            {orders.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">{isAr ? "لا توجد طلبات بعد" : "No orders yet"}</p>
            ) : orders.map((order: any) => (
              <div key={order.id} className="bg-card rounded-2xl border border-border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-muted-foreground">{order.order_number}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    order.status === "completed" ? "bg-success/10 text-success" :
                    order.status === "accepted" ? "bg-primary/10 text-primary" :
                    order.status === "rejected" ? "bg-destructive/10 text-destructive" :
                    "bg-accent/10 text-accent"
                  }`}>
                    {order.status === "pending" ? (isAr ? "جديد" : "New") :
                     order.status === "accepted" ? (isAr ? "مقبول" : "Accepted") :
                     order.status === "completed" ? (isAr ? "مكتمل" : "Completed") :
                     isAr ? "مرفوض" : "Rejected"}
                  </span>
                </div>
                {order.description && <p className="text-sm text-foreground">{order.description}</p>}
                <p className="text-xs text-muted-foreground">{isAr ? "السعر:" : "Price:"} {order.total_price} {isAr ? "ج.م" : "EGP"} • {isAr ? "العمولة:" : "Commission:"} {order.commission} {isAr ? "ج.م" : "EGP"}</p>
                
                {order.status === "pending" && (
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-success text-success-foreground" onClick={() => handleOrder(order.id, "accepted")}>
                      <CheckCircle className="w-4 h-4 ml-1" /> {isAr ? "قبول" : "Accept"}
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => handleOrder(order.id, "rejected")}>
                      <XCircle className="w-4 h-4 ml-1" /> {isAr ? "رفض" : "Reject"}
                    </Button>
                  </div>
                )}
                {order.status === "accepted" && (
                  <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => handleOrder(order.id, "completed")}>
                    <CheckCircle className="w-4 h-4 ml-1" /> {isAr ? "تم الإنجاز" : "Mark Complete"}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CraftsmanDashboard;
