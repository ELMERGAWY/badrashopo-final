import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Package, Plus, Edit2, Trash2, X, Save, Image, Tag, History, Percent, ArrowUpRight, Clock, CheckCircle, XCircle, Upload, Palette, Ruler, Weight } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  original_price: number | null;
  image_url: string | null;
  images: string[] | null;
  category: string | null;
  is_available: boolean;
  approval_status: string;
  sizes: string[] | null;
  colors: string[] | null;
  weight: string | null;
}

interface Offer {
  id: string;
  name: string;
  type: string;
  discount_percent: number;
  discount_amount: number;
  product_ids: string[];
  related_product_ids: string[];
  is_active: boolean;
  starts_at: string;
  ends_at: string | null;
}

const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const COMMON_COLORS = [
  { name: "أبيض", value: "#FFFFFF" },
  { name: "أسود", value: "#000000" },
  { name: "أحمر", value: "#EF4444" },
  { name: "أزرق", value: "#3B82F6" },
  { name: "أخضر", value: "#22C55E" },
  { name: "أصفر", value: "#EAB308" },
  { name: "برتقالي", value: "#F97316" },
  { name: "بنفسجي", value: "#A855F7" },
  { name: "وردي", value: "#EC4899" },
  { name: "بني", value: "#92400E" },
  { name: "رمادي", value: "#6B7280" },
  { name: "بيج", value: "#D2B48C" },
];

const MerchantProductsPage = () => {
  const { user, profile, loading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", original_price: "", category: "", weight: "" });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState("");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [customColor, setCustomColor] = useState("");
  const [productImages, setProductImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"products" | "offers" | "audit">("products");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerForm, setOfferForm] = useState({ name: "", type: "discount", discount_percent: "", discount_amount: "", product_ids: [] as string[], related_product_ids: [] as string[] });

  useEffect(() => { if (user) { fetchProducts(); fetchOffers(); fetchAuditLogs(); } }, [user]);

  const fetchProducts = async () => {
    if (!user) return;
    setLoadingProducts(true);
    const { data } = await supabase.from("products").select("*").eq("merchant_id", user.id).order("created_at", { ascending: false });
    setProducts((data as any[]) || []);
    setLoadingProducts(false);
  };

  const fetchOffers = async () => {
    if (!user) return;
    const { data } = await (supabase.from("product_offers") as any).select("*").eq("merchant_id", user.id).order("created_at", { ascending: false });
    setOffers(data || []);
  };

  const fetchAuditLogs = async () => {
    if (!user) return;
    const { data } = await (supabase.from("audit_logs") as any).select("*").order("created_at", { ascending: false }).limit(50);
    setAuditLogs(data || []);
  };

  const uploadProductImages = async (productId: string, files: File[]): Promise<string[]> => {
    const urls: string[] = [];
    for (let i = 0; i < Math.min(files.length, 5); i++) {
      const file = files[i];
      const ext = file.name.split(".").pop();
      const path = `${user!.id}/${productId}_${i}_${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, { upsert: true });
      if (error) { toast.error(`خطأ في رفع الصورة ${i + 1}`); continue; }
      const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
      urls.push(urlData.publicUrl);
    }
    return urls;
  };

  const handleSubmit = async () => {
    if (!user || !form.name.trim() || !form.price) { toast.error("أدخل اسم المنتج والسعر"); return; }
    if (!editingId && productImages.length === 0) { toast.error("يرجى إضافة صورة واحدة على الأقل"); return; }
    if (productImages.length > 5) { toast.error("الحد الأقصى 5 صور"); return; }
    setSaving(true);

    const payload: any = {
      merchant_id: user.id,
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: parseInt(form.price),
      original_price: form.original_price ? parseInt(form.original_price) : null,
      category: form.category.trim() || null,
      weight: form.weight.trim() || null,
      sizes: selectedSizes.length > 0 ? selectedSizes : [],
      colors: selectedColors.length > 0 ? selectedColors : [],
      approval_status: "pending",
    };

    if (editingId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editingId);
      if (error) { toast.error(error.message); setSaving(false); return; }

      if (productImages.length > 0) {
        setUploading(true);
        const newUrls = await uploadProductImages(editingId, productImages);
        const allImages = [...existingImages, ...newUrls].slice(0, 5);
        if (allImages.length > 0) {
          await supabase.from("products").update({ images: allImages, image_url: allImages[0] } as any).eq("id", editingId);
        }
        setUploading(false);
      }
      toast.success("تم تحديث المنتج — في انتظار موافقة الإدارة");
    } else {
      const { data: newProduct, error } = await supabase.from("products").insert(payload).select("id").single();
      if (error) { toast.error(error.message); setSaving(false); return; }

      if (newProduct && productImages.length > 0) {
        setUploading(true);
        const urls = await uploadProductImages(newProduct.id, productImages);
        if (urls.length > 0) {
          await supabase.from("products").update({ images: urls, image_url: urls[0] } as any).eq("id", newProduct.id);
        }
        setUploading(false);
      }
      toast.success("تم إضافة المنتج — في انتظار موافقة الإدارة");
    }

    setSaving(false);
    resetForm();
    fetchProducts();
  };

  const handleSingleImageUpload = async (productId: string, file: File) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user!.id}/${productId}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { upsert: true });
    if (uploadError) { toast.error(uploadError.message); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
    await supabase.from("products").update({ image_url: urlData.publicUrl }).eq("id", productId);
    toast.success("تم رفع الصورة");
    setUploading(false);
    fetchProducts();
  };

  const toggleAvailability = async (productId: string, current: boolean) => {
    await supabase.from("products").update({ is_available: !current }).eq("id", productId);
    fetchProducts();
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    await supabase.from("products").delete().eq("id", productId);
    toast.success("تم حذف المنتج");
    fetchProducts();
  };

  const editProduct = (p: Product) => {
    setEditingId(p.id);
    setForm({ name: p.name, description: p.description || "", price: String(p.price), original_price: p.original_price ? String(p.original_price) : "", category: p.category || "", weight: p.weight || "" });
    setSelectedSizes(p.sizes || []);
    setSelectedColors(p.colors || []);
    setExistingImages(p.images || []);
    setProductImages([]);
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ name: "", description: "", price: "", original_price: "", category: "", weight: "" });
    setSelectedSizes([]);
    setSelectedColors([]);
    setCustomSize("");
    setCustomColor("");
    setProductImages([]);
    setExistingImages([]);
  };

  const toggleSize = (s: string) => setSelectedSizes(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const addCustomSize = () => { if (customSize.trim() && !selectedSizes.includes(customSize.trim())) { setSelectedSizes(prev => [...prev, customSize.trim()]); setCustomSize(""); } };
  const toggleColor = (c: string) => setSelectedColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  const addCustomColor = () => { if (customColor.trim() && !selectedColors.includes(customColor.trim())) { setSelectedColors(prev => [...prev, customColor.trim()]); setCustomColor(""); } };

  const saveOffer = async () => {
    if (!user || !offerForm.name.trim()) { toast.error("أدخل اسم العرض"); return; }
    const payload: any = {
      merchant_id: user.id,
      name: offerForm.name.trim(),
      type: offerForm.type,
      discount_percent: offerForm.discount_percent ? parseInt(offerForm.discount_percent) : 0,
      discount_amount: offerForm.discount_amount ? parseInt(offerForm.discount_amount) : 0,
      product_ids: offerForm.product_ids,
      related_product_ids: offerForm.related_product_ids,
    };
    const { error } = await (supabase.from("product_offers") as any).insert(payload);
    if (error) return toast.error(error.message);
    toast.success("تم إضافة العرض");
    setShowOfferForm(false);
    setOfferForm({ name: "", type: "discount", discount_percent: "", discount_amount: "", product_ids: [], related_product_ids: [] });
    fetchOffers();
  };

  const toggleOffer = async (offerId: string, isActive: boolean) => {
    await (supabase.from("product_offers") as any).update({ is_active: !isActive }).eq("id", offerId);
    fetchOffers();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const approvalBadge = (status: string) => {
    if (status === "approved") return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"><CheckCircle className="w-3 h-3" /> معتمد</span>;
    if (status === "rejected") return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"><XCircle className="w-3 h-3" /> مرفوض</span>;
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"><Clock className="w-3 h-3" /> في انتظار الموافقة</span>;
  };

  const offerTypeLabels: Record<string, string> = { discount: "خصم", bundle: "باقة", upsell: "ترقية", cross_sell: "منتج مرتبط" };
  const totalImages = existingImages.length + productImages.length;

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">منتجاتي</h1>
          </div>
          {activeTab === "products" && (
            <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-gradient-teal text-primary-foreground" size="sm">
              <Plus className="w-4 h-4 ml-1" /> إضافة منتج
            </Button>
          )}
          {activeTab === "offers" && (
            <Button onClick={() => setShowOfferForm(true)} className="bg-gradient-gold text-accent-foreground" size="sm">
              <Plus className="w-4 h-4 ml-1" /> عرض جديد
            </Button>
          )}
        </div>
      </div>

      <div className="container py-4">
        <div className="flex gap-2">
          <button onClick={() => setActiveTab("products")} className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab === "products" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>المنتجات ({products.length})</button>
          <button onClick={() => setActiveTab("offers")} className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab === "offers" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>العروض ({offers.length})</button>
          <button onClick={() => setActiveTab("audit")} className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab === "audit" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>سجل التعديلات</button>
        </div>
      </div>

      {activeTab === "products" && (
        <>
          {showForm && (
            <div className="container py-4">
              <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-foreground text-lg">{editingId ? "تعديل منتج" : "إضافة منتج جديد"}</h3>
                  <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
                </div>

                {/* Basic Info */}
                <input placeholder="اسم المنتج *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                <textarea placeholder="وصف المنتج (اكتب وصف تفصيلي للمنتج)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />

                {/* Price */}
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="السعر * (ج.م)" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  <input placeholder="السعر قبل الخصم" type="number" value={form.original_price} onChange={e => setForm(f => ({ ...f, original_price: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <input placeholder="القسم (مثال: ملابس، إلكترونيات، أدوات منزلية)" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />

                {/* Sizes */}
                <div className="space-y-2 border border-border rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-primary" />
                    <p className="text-sm font-medium text-foreground">المقاسات (اختياري — للملابس والأحذية)</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_SIZES.map(s => (
                      <button key={s} onClick={() => toggleSize(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${selectedSizes.includes(s) ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border hover:border-primary/50"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                  {selectedSizes.filter(s => !COMMON_SIZES.includes(s)).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {selectedSizes.filter(s => !COMMON_SIZES.includes(s)).map(s => (
                        <span key={s} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-primary/10 text-primary">
                          {s}
                          <button onClick={() => toggleSize(s)} className="hover:text-destructive">×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input placeholder="مقاس مخصص (مثال: 42، وسط)" value={customSize} onChange={e => setCustomSize(e.target.value)} onKeyDown={e => e.key === "Enter" && addCustomSize()} className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    <Button type="button" size="sm" variant="outline" onClick={addCustomSize} className="h-9 text-xs">إضافة</Button>
                  </div>
                </div>

                {/* Colors */}
                <div className="space-y-2 border border-border rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-primary" />
                    <p className="text-sm font-medium text-foreground">الألوان المتاحة (اختياري)</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_COLORS.map(c => (
                      <button key={c.name} onClick={() => toggleColor(c.name)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${selectedColors.includes(c.name) ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border hover:border-primary/50"}`}>
                        <span className="w-3 h-3 rounded-full border border-border/50 shrink-0" style={{ backgroundColor: c.value }} />
                        {c.name}
                      </button>
                    ))}
                  </div>
                  {selectedColors.filter(c => !COMMON_COLORS.map(x => x.name).includes(c)).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {selectedColors.filter(c => !COMMON_COLORS.map(x => x.name).includes(c)).map(c => (
                        <span key={c} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-primary/10 text-primary">
                          {c}
                          <button onClick={() => toggleColor(c)} className="hover:text-destructive">×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input placeholder="لون مخصص (مثال: كحلي، سماوي)" value={customColor} onChange={e => setCustomColor(e.target.value)} onKeyDown={e => e.key === "Enter" && addCustomColor()} className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    <Button type="button" size="sm" variant="outline" onClick={addCustomColor} className="h-9 text-xs">إضافة</Button>
                  </div>
                </div>

                {/* Weight */}
                <div className="space-y-2 border border-border rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <Weight className="w-4 h-4 text-primary" />
                    <p className="text-sm font-medium text-foreground">الوزن (اختياري)</p>
                  </div>
                  <input placeholder="مثال: 500 جرام، 1.5 كجم" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} className="w-full h-9 px-3 rounded-lg border border-input bg-background text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>

                {/* Images */}
                <div className="space-y-2 border border-border rounded-xl p-3">
                  <p className="text-sm font-medium text-foreground">📸 صور المنتج * (1-5 صور)</p>

                  {/* Existing images when editing */}
                  {existingImages.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">الصور الحالية:</p>
                      <div className="flex flex-wrap gap-2">
                        {existingImages.map((url, i) => (
                          <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-border">
                            <img src={url} alt="" className="w-full h-full object-cover" />
                            <button onClick={() => setExistingImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-bl text-xs w-4 h-4 flex items-center justify-center">×</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {productImages.map((f, i) => (
                      <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-border">
                        <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                        <button onClick={() => setProductImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-bl text-xs w-4 h-4 flex items-center justify-center">×</button>
                      </div>
                    ))}
                    {totalImages < 5 && (
                      <label className="w-16 h-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50">
                        <Upload className="w-5 h-5 text-muted-foreground" />
                        <input type="file" accept="image/*" className="hidden" multiple onChange={e => {
                          if (e.target.files) {
                            const newFiles = Array.from(e.target.files);
                            const remaining = 5 - totalImages;
                            setProductImages(prev => [...prev, ...newFiles.slice(0, remaining)]);
                          }
                        }} />
                      </label>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{totalImages}/5 صور</p>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-xl p-3 text-xs text-yellow-700 dark:text-yellow-300">
                  ⚠️ المنتج سيكون في انتظار موافقة الإدارة قبل الظهور في المتجر.
                </div>

                <Button onClick={handleSubmit} disabled={saving || uploading} className="w-full bg-gradient-teal text-primary-foreground font-bold h-12 text-base">
                  <Save className="w-4 h-4 ml-1" /> {uploading ? "جاري رفع الصور..." : saving ? "جاري الحفظ..." : editingId ? "تحديث المنتج" : "إضافة المنتج"}
                </Button>
              </div>
            </div>
          )}

          <div className="container py-4 space-y-3">
            {loadingProducts ? (
              <div className="flex items-center justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
            ) : products.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <Package className="w-16 h-16 text-muted-foreground mx-auto" />
                <h2 className="text-xl font-bold text-foreground">لا يوجد منتجات</h2>
                <p className="text-muted-foreground">أضف منتجاتك ليبدأ العملاء بالطلب</p>
                <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-gradient-teal text-primary-foreground">
                  <Plus className="w-4 h-4 ml-1" /> إضافة أول منتج
                </Button>
              </div>
            ) : (
              products.map(p => (
                <div key={p.id} className="bg-card rounded-2xl border border-border p-4 flex gap-4 items-start">
                  <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center overflow-hidden shrink-0 relative group">
                    {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <Package className="w-6 h-6 text-muted-foreground/30" />}
                    <label className="absolute inset-0 bg-foreground/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                      <Image className="w-5 h-5 text-primary-foreground" />
                      <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleSingleImageUpload(p.id, e.target.files[0])} />
                    </label>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-foreground">{p.name}</h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {p.category && <span className="text-xs text-muted-foreground">{p.category}</span>}
                          {approvalBadge(p.approval_status || "pending")}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => editProduct(p)} className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteProduct(p.id)} className="w-7 h-7 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-bold text-primary">{p.price} ج.م</span>
                      {p.original_price && <span className="text-xs text-muted-foreground line-through">{p.original_price}</span>}
                    </div>
                    {/* Attributes */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {p.sizes && p.sizes.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">📏 {p.sizes.join(", ")}</span>
                      )}
                      {p.colors && p.colors.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">🎨 {p.colors.join(", ")}</span>
                      )}
                      {p.weight && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">⚖️ {p.weight}</span>
                      )}
                    </div>
                    {/* Thumbnails */}
                    {p.images && p.images.length > 1 && (
                      <div className="flex gap-1 mt-2">
                        {p.images.slice(0, 5).map((url: string, i: number) => (
                          <div key={i} className="w-8 h-8 rounded overflow-hidden border border-border">
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    )}
                    <button onClick={() => toggleAvailability(p.id, p.is_available)} className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${p.is_available ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"}`}>
                      {p.is_available ? "متاح" : "غير متاح"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {activeTab === "offers" && (
        <div className="container py-4 space-y-4">
          {showOfferForm && (
            <div className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة عرض جديد</h3>
                <button onClick={() => setShowOfferForm(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="اسم العرض *" value={offerForm.name} onChange={e => setOfferForm(f => ({ ...f, name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <select value={offerForm.type} onChange={e => setOfferForm(f => ({ ...f, type: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                <option value="discount">خصم على منتجات</option>
                <option value="bundle">باقة (اشتري أكتر ووفر)</option>
                <option value="upsell">ترقية (منتج أفضل)</option>
                <option value="cross_sell">منتج مرتبط (اشتري مع)</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="نسبة الخصم %" type="number" value={offerForm.discount_percent} onChange={e => setOfferForm(f => ({ ...f, discount_percent: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
                <input placeholder="خصم مبلغ ج.م" type="number" value={offerForm.discount_amount} onChange={e => setOfferForm(f => ({ ...f, discount_amount: e.target.value }))} className="h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">المنتجات المشمولة:</p>
                <div className="flex flex-wrap gap-2">
                  {products.map(p => (
                    <button key={p.id} onClick={() => setOfferForm(f => ({ ...f, product_ids: f.product_ids.includes(p.id) ? f.product_ids.filter(id => id !== p.id) : [...f.product_ids, p.id] }))}
                      className={`px-3 py-1 rounded-full text-xs ${offerForm.product_ids.includes(p.id) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
              {(offerForm.type === "upsell" || offerForm.type === "cross_sell") && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-foreground">المنتجات المقترحة:</p>
                  <div className="flex flex-wrap gap-2">
                    {products.map(p => (
                      <button key={p.id} onClick={() => setOfferForm(f => ({ ...f, related_product_ids: f.related_product_ids.includes(p.id) ? f.related_product_ids.filter(id => id !== p.id) : [...f.related_product_ids, p.id] }))}
                        className={`px-3 py-1 rounded-full text-xs ${offerForm.related_product_ids.includes(p.id) ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <Button onClick={saveOffer} className="w-full bg-gradient-gold text-accent-foreground font-bold">
                <Save className="w-4 h-4 ml-1" /> حفظ العرض
              </Button>
            </div>
          )}

          {offers.length === 0 ? (
            <div className="text-center py-12">
              <Percent className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">لا توجد عروض حالياً</p>
            </div>
          ) : (
            offers.map(o => (
              <div key={o.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-foreground">{o.name}</h3>
                  <p className="text-xs text-muted-foreground">{offerTypeLabels[o.type]} — {o.discount_percent}% / {o.discount_amount} ج.م</p>
                </div>
                <button onClick={() => toggleOffer(o.id, o.is_active)} className={`px-3 py-1 rounded-full text-xs font-medium ${o.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {o.is_active ? "فعّال" : "متوقف"}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "audit" && (
        <div className="container py-4 space-y-3">
          {auditLogs.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">لا يوجد سجل تعديلات</p>
            </div>
          ) : (
            auditLogs.map(log => (
              <div key={log.id} className="bg-card rounded-xl border border-border p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">{log.action}</span>
                  <span className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleDateString("ar-EG")}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{log.target_type}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MerchantProductsPage;
