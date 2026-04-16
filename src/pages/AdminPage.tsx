import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, ShoppingCart, Shield, Store, Truck, CheckCircle, XCircle, Clock, Wallet, Image, Stethoscope, Bus, Plus, Save, X, Megaphone, History, CreditCard, Package, FlaskConical, Trash2, Home, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const zones = [
  { id: "badrashin", name: "البدرشين" },
  { id: "hawamdia", name: "الحوامدية" },
];

const defaultWorkingHours = [
  { day: "saturday", start: "09:00", end: "17:00", enabled: true },
  { day: "sunday", start: "09:00", end: "17:00", enabled: true },
  { day: "monday", start: "09:00", end: "17:00", enabled: true },
  { day: "tuesday", start: "09:00", end: "17:00", enabled: true },
  { day: "wednesday", start: "09:00", end: "17:00", enabled: true },
  { day: "thursday", start: "09:00", end: "14:00", enabled: true },
  { day: "friday", start: "00:00", end: "00:00", enabled: false },
];

const dayLabelsAr: Record<string, string> = { saturday: "السبت", sunday: "الأحد", monday: "الاثنين", tuesday: "الثلاثاء", wednesday: "الأربعاء", thursday: "الخميس", friday: "الجمعة" };

const craftTypes = [
  { id: "plumber", name: "سباك" },
  { id: "electrician", name: "كهربائي" },
  { id: "painter", name: "نقاش" },
  { id: "carpenter", name: "نجار" },
  { id: "tiler", name: "مبلّط" },
  { id: "ac_tech", name: "فني تكييف" },
  { id: "general", name: "عام" },
];

const AdminPage = () => {
  const { user, isAdmin, loading } = useAuth();
  const [stats, setStats] = useState<any>({});
  const [users, setUsers] = useState<any[]>([]);
  const [topups, setTopups] = useState<any[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [tab, setTab] = useState<string>("all");

  // Add merchant form
  const [showAddMerchant, setShowAddMerchant] = useState(false);
  const [merchantForm, setMerchantForm] = useState({ email: "", password: "", full_name: "", store_name: "", phone: "", zone: "badrashin" });

  // Add courier form
  const [showAddCourier, setShowAddCourier] = useState(false);
  const [courierForm, setCourierForm] = useState({ email: "", password: "", full_name: "", phone: "", zone: "badrashin", vehicle_type: "motorcycle" });

  // Add craftsman form
  const [showAddCraftsman, setShowAddCraftsman] = useState(false);
  const [craftsmanForm, setCraftsmanForm] = useState({ email: "", password: "", full_name: "", phone: "", zone: "badrashin", craft_type: "general", bio: "" });

  // Add product for merchant
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>("");
  const [productForm, setProductForm] = useState({ name: "", price: "", description: "", category: "" });

  // Credit wallet
  const [showCreditWallet, setShowCreditWallet] = useState(false);
  const [creditForm, setCreditForm] = useState({ userId: "", amount: "", reason: "" });

  // Add ad form
  const [showAddAd, setShowAddAd] = useState(false);
  const [adForm, setAdForm] = useState({ title: "", link_url: "", image_url: "", position: "top", price_paid: "", merchant_id: "" });

  // Merchant products view
  const [merchantProducts, setMerchantProducts] = useState<any[]>([]);
  const [viewingMerchantProducts, setViewingMerchantProducts] = useState<string | null>(null);

  // Document viewer
  const [viewingDocs, setViewingDocs] = useState<any | null>(null);
  const [docUrls, setDocUrls] = useState<Record<string, string>>({});

  // Add clinic form
  const [showAddClinic, setShowAddClinic] = useState(false);
  const [clinicForm, setClinicForm] = useState({ name: "", type: "doctor", specialty: "", address: "", phone: "", slot_duration_minutes: 15, home_visits_enabled: false, home_visit_price: 0 });
  const [clinicWorkingHours, setClinicWorkingHours] = useState(defaultWorkingHours);

  // Add bus form
  const [showAddBus, setShowAddBus] = useState(false);
  const [busForm, setBusForm] = useState({ bus_name: "", school_name: "", route_description: "", total_seats: 30, price_per_seat: 0, phone: "", zone: "badrashin" });

  useEffect(() => { if (isAdmin) fetchData(); }, [isAdmin]);

  const fetchData = async () => {
    setLoadingData(true);
    const [profilesRes, rolesRes, topupsRes, ordersRes, clinicsRes, busesRes, adsRes] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact" }),
      supabase.from("user_roles").select("role"),
      supabase.from("topup_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("id", { count: "exact" }),
      supabase.from("clinics").select("*").order("created_at", { ascending: false }),
      (supabase.from("school_buses") as any).select("*").order("created_at", { ascending: false }),
      (supabase.from("featured_ads") as any).select("*").order("created_at", { ascending: false }),
    ]);

    const profiles = profilesRes.data || [];
    const roles = rolesRes.data || [];
    const pending = profiles.filter((p: any) => p.approval_status === "pending" && p.onboarding_completed && p.account_type !== "customer").length;
    const pendingTopups = topupsRes.data?.filter((t: any) => t.status === "pending").length || 0;
    const pendingBuses = busesRes.data?.filter((b: any) => b.status === "pending").length || 0;

    setStats({
      totalUsers: profilesRes.count || 0,
      merchants: roles.filter((r: any) => r.role === "merchant").length,
      couriers: roles.filter((r: any) => r.role === "courier").length,
      craftsmen: roles.filter((r: any) => r.role === "craftsman").length,
      pending, pendingTopups, pendingBuses,
      totalOrders: ordersRes.count || 0,
      totalClinics: clinicsRes.data?.length || 0,
    });
    setUsers(profiles);
    setTopups(topupsRes.data || []);
    setClinics(clinicsRes.data || []);
    setBuses(busesRes.data || []);
    setAds(adsRes.data || []);
    setLoadingData(false);
  };

  const handleApproval = async (userId: string, status: "approved" | "rejected") => {
    const { error } = await supabase.from("profiles").update({ approval_status: status }).eq("user_id", userId);
    if (error) return toast.error(error.message);
    toast.success(status === "approved" ? "تم قبول الطلب" : "تم رفض الطلب");
    try { await supabase.functions.invoke("send-notification", { body: { type: status === "approved" ? "account_approved" : "account_rejected", data: { user_id: userId } } }); } catch {}
    fetchData();
  };

  const handleTopup = async (topupId: string, userId: string, amount: number, action: "approved" | "rejected") => {
    const { error } = await supabase.from("topup_requests").update({ status: action, reviewed_by: user!.id, reviewed_at: new Date().toISOString() }).eq("id", topupId);
    if (error) return toast.error(error.message);
    if (action === "approved") {
      const { data: wallet } = await supabase.from("wallets").select("balance").eq("user_id", userId).single();
      await supabase.from("wallets").update({ balance: (wallet?.balance || 0) + amount }).eq("user_id", userId);
      toast.success(`تم شحن ${amount} جنيه بنجاح`);
    } else toast.success("تم رفض طلب الشحن");
    fetchData();
  };

  const handleClinicStatus = async (clinicId: string, status: string) => {
    const { error } = await supabase.from("clinics").update({ status } as any).eq("id", clinicId);
    if (error) return toast.error(error.message);
    toast.success(status === "active" ? "تم تفعيل العيادة" : "تم إيقاف العيادة");
    fetchData();
  };

  const deleteClinic = async (clinicId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه العيادة/المعمل؟")) return;
    const { error } = await supabase.from("clinics").delete().eq("id", clinicId);
    if (error) return toast.error(error.message);
    toast.success("تم حذف العيادة/المعمل");
    fetchData();
  };

  const handleBusStatus = async (busId: string, status: string) => {
    const { error } = await (supabase.from("school_buses") as any).update({ status }).eq("id", busId);
    if (error) return toast.error(error.message);
    toast.success(status === "active" ? "تم تفعيل الباص" : "تم إيقاف/رفض الباص");
    fetchData();
  };

  const deleteBus = async (busId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الباص؟")) return;
    const { error } = await (supabase.from("school_buses") as any).delete().eq("id", busId);
    if (error) return toast.error(error.message);
    toast.success("تم حذف الباص");
    fetchData();
  };

  const addClinic = async () => {
    if (!clinicForm.name) return toast.error("أدخل اسم العيادة/المعمل");
    const { error } = await supabase.from("clinics").insert({
      ...clinicForm,
      user_id: user!.id,
      working_hours: clinicWorkingHours,
      status: "active",
    } as any);
    if (error) return toast.error(error.message);
    toast.success("تم إضافة العيادة/المعمل بنجاح");
    setShowAddClinic(false);
    setClinicForm({ name: "", type: "doctor", specialty: "", address: "", phone: "", slot_duration_minutes: 15, home_visits_enabled: false, home_visit_price: 0 });
    setClinicWorkingHours(defaultWorkingHours);
    fetchData();
  };

  const addBus = async () => {
    if (!busForm.bus_name) return toast.error("أدخل اسم الباص");
    const { error } = await (supabase.from("school_buses") as any).insert({
      ...busForm,
      user_id: user!.id,
      status: "active",
      monthly_fee_paid: true,
      monthly_fee_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
    if (error) return toast.error(error.message);
    toast.success("تم إضافة الباص بنجاح");
    setShowAddBus(false);
    setBusForm({ bus_name: "", school_name: "", route_description: "", total_seats: 30, price_per_seat: 0, phone: "", zone: "badrashin" });
    fetchData();
  };

  const addMerchant = async () => {
    if (!merchantForm.email || !merchantForm.password || !merchantForm.full_name) return toast.error("أكمل البيانات المطلوبة");
    const { data: signupData, error: signupErr } = await supabase.auth.signUp({
      email: merchantForm.email,
      password: merchantForm.password,
      options: { data: { full_name: merchantForm.full_name, account_type: "merchant" } }
    });
    if (signupErr) return toast.error(signupErr.message);
    if (!signupData.user) return toast.error("فشل إنشاء الحساب");

    await supabase.from("profiles").update({
      approval_status: "approved",
      onboarding_completed: true,
      phone: merchantForm.phone || null,
      zone: merchantForm.zone,
    }).eq("user_id", signupData.user.id);

    if (merchantForm.store_name) {
      await supabase.from("merchant_profiles").update({ store_name: merchantForm.store_name }).eq("user_id", signupData.user.id);
    }

    toast.success("تم إضافة التاجر بنجاح");
    setShowAddMerchant(false);
    setMerchantForm({ email: "", password: "", full_name: "", store_name: "", phone: "", zone: "badrashin" });
    fetchData();
  };

  const addCourier = async () => {
    if (!courierForm.email || !courierForm.password || !courierForm.full_name) return toast.error("أكمل البيانات المطلوبة");
    const { data: signupData, error: signupErr } = await supabase.auth.signUp({
      email: courierForm.email,
      password: courierForm.password,
      options: { data: { full_name: courierForm.full_name, account_type: "courier" } }
    });
    if (signupErr) return toast.error(signupErr.message);
    if (!signupData.user) return toast.error("فشل إنشاء الحساب");

    await supabase.from("profiles").update({
      approval_status: "approved",
      onboarding_completed: true,
      phone: courierForm.phone || null,
      zone: courierForm.zone,
    }).eq("user_id", signupData.user.id);

    await supabase.from("courier_profiles").update({ vehicle_type: courierForm.vehicle_type }).eq("user_id", signupData.user.id);

    toast.success("تم إضافة المندوب بنجاح");
    setShowAddCourier(false);
    setCourierForm({ email: "", password: "", full_name: "", phone: "", zone: "badrashin", vehicle_type: "motorcycle" });
    fetchData();
  };

  const addCraftsman = async () => {
    if (!craftsmanForm.email || !craftsmanForm.password || !craftsmanForm.full_name) return toast.error("أكمل البيانات المطلوبة");
    const { data: signupData, error: signupErr } = await supabase.auth.signUp({
      email: craftsmanForm.email,
      password: craftsmanForm.password,
      options: { data: { full_name: craftsmanForm.full_name, account_type: "craftsman", craft_type: craftsmanForm.craft_type } }
    });
    if (signupErr) return toast.error(signupErr.message);
    if (!signupData.user) return toast.error("فشل إنشاء الحساب");

    await supabase.from("profiles").update({
      approval_status: "approved",
      onboarding_completed: true,
      phone: craftsmanForm.phone || null,
      zone: craftsmanForm.zone,
    }).eq("user_id", signupData.user.id);

    await supabase.from("craftsman_profiles").update({
      craft_type: craftsmanForm.craft_type,
      bio: craftsmanForm.bio || null,
      status: "approved",
    } as any).eq("user_id", signupData.user.id);

    toast.success("تم إضافة الصنايعي بنجاح");
    setShowAddCraftsman(false);
    setCraftsmanForm({ email: "", password: "", full_name: "", phone: "", zone: "badrashin", craft_type: "general", bio: "" });
    fetchData();
  };

  const addProductForMerchant = async () => {
    if (!productForm.name || !productForm.price || !selectedMerchantId) return toast.error("أكمل البيانات");
    const { error } = await supabase.from("products").insert({
      merchant_id: selectedMerchantId,
      name: productForm.name,
      price: parseInt(productForm.price),
      description: productForm.description || null,
      category: productForm.category || null,
      approval_status: "approved",
    });
    if (error) return toast.error(error.message);
    toast.success("تم إضافة المنتج");
    setShowAddProduct(false);
    setProductForm({ name: "", price: "", description: "", category: "" });
    if (viewingMerchantProducts) fetchMerchantProducts(viewingMerchantProducts);
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    await supabase.from("products").delete().eq("id", productId);
    toast.success("تم حذف المنتج");
    if (viewingMerchantProducts) fetchMerchantProducts(viewingMerchantProducts);
  };

  const creditWallet = async () => {
    if (!creditForm.userId || !creditForm.amount) return toast.error("أكمل البيانات");
    const amount = parseInt(creditForm.amount);
    const { data: wallet } = await supabase.from("wallets").select("id, balance").eq("user_id", creditForm.userId).single();
    if (!wallet) return toast.error("المحفظة غير موجودة");
    const newBalance = (wallet.balance || 0) + amount;
    await supabase.from("wallets").update({ balance: newBalance }).eq("user_id", creditForm.userId);
    await (supabase.from("wallet_transactions") as any).insert({
      wallet_id: wallet.id, user_id: creditForm.userId, amount, balance_after: newBalance,
      type: "admin_credit", description: creditForm.reason || "إضافة رصيد من الإدارة",
    });
    toast.success(`تم إضافة ${amount} ج.م للعميل`);
    setShowCreditWallet(false);
    setCreditForm({ userId: "", amount: "", reason: "" });
  };

  const addAd = async () => {
    if (!adForm.title) return toast.error("أدخل عنوان الإعلان");
    const { error } = await (supabase.from("featured_ads") as any).insert({
      ...adForm,
      price_paid: adForm.price_paid ? parseInt(adForm.price_paid) : 0,
      merchant_id: adForm.merchant_id || null,
      created_by: user!.id,
    });
    if (error) return toast.error(error.message);
    toast.success("تم إضافة الإعلان");
    setShowAddAd(false);
    setAdForm({ title: "", link_url: "", image_url: "", position: "top", price_paid: "", merchant_id: "" });
    fetchData();
  };

  const toggleAd = async (adId: string, isActive: boolean) => {
    await (supabase.from("featured_ads") as any).update({ is_active: !isActive }).eq("id", adId);
    fetchData();
  };

  const deleteAd = async (adId: string) => {
    if (!confirm("حذف هذا الإعلان؟")) return;
    await (supabase.from("featured_ads") as any).delete().eq("id", adId);
    toast.success("تم حذف الإعلان");
    fetchData();
  };

  const fetchMerchantProducts = async (merchantUserId: string) => {
    const { data } = await supabase.from("products").select("*").eq("merchant_id", merchantUserId).order("created_at", { ascending: false });
    setMerchantProducts(data || []);
    setViewingMerchantProducts(merchantUserId);
    setSelectedMerchantId(merchantUserId);
  };

  const viewUserDocs = async (u: any) => {
    const urls: Record<string, string> = {};
    
    if (u.account_type === "merchant") {
      const { data: mp } = await supabase.from("merchant_profiles").select("id_front_url, store_front_url, logo_url").eq("user_id", u.user_id).single();
      if (mp) {
        // id_front_url is a path in documents (private), get signed URL
        if ((mp as any).id_front_url) {
          const val = (mp as any).id_front_url;
          if (val.startsWith("http")) { urls["بطاقة الهوية"] = val; }
          else { const { data: s } = await supabase.storage.from("documents").createSignedUrl(val, 3600); if (s) urls["بطاقة الهوية"] = s.signedUrl; }
        }
        if ((mp as any).store_front_url) {
          const val = (mp as any).store_front_url;
          if (val.startsWith("http")) { urls["صورة المتجر"] = val; }
          else { const { data: s } = await supabase.storage.from("documents").createSignedUrl(val, 3600); if (s) urls["صورة المتجر"] = s.signedUrl; }
        }
        if ((mp as any).logo_url) {
          const val = (mp as any).logo_url;
          if (val.startsWith("http")) { urls["لوجو المتجر"] = val; }
          else { const { data: s } = await supabase.storage.from("documents").createSignedUrl(val, 3600); if (s) urls["لوجو المتجر"] = s.signedUrl; }
        }
      }
    } else if (u.account_type === "courier") {
      const { data: cp } = await supabase.from("courier_profiles").select("id_front_url, id_back_url, license_url, criminal_record_url").eq("user_id", u.user_id).single();
      if (cp) {
        for (const [label, key] of [["بطاقة الهوية (أمام)", "id_front_url"], ["بطاقة الهوية (خلف)", "id_back_url"], ["الرخصة", "license_url"], ["الفيش والتشبيه", "criminal_record_url"]]) {
          const val = (cp as any)[key];
          if (val) {
            if (val.startsWith("http")) { urls[label] = val; }
            else { const { data: s } = await supabase.storage.from("documents").createSignedUrl(val, 3600); if (s) urls[label] = s.signedUrl; }
          }
        }
      }
    }
    
    setDocUrls(urls);
    setViewingDocs(u);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;
  if (!isAdmin) return <Navigate to="/home" />;

  const filteredUsers = users.filter((u: any) => {
    if (tab === "pending") return u.approval_status === "pending" && u.onboarding_completed && u.account_type !== "customer";
    if (tab === "merchants") return u.account_type === "merchant";
    if (tab === "couriers") return u.account_type === "courier";
    if (tab === "doctors") return u.account_type === "doctor" || u.account_type === "lab";
    if (tab === "craftsmen") return u.account_type === "craftsman";
    return tab === "all";
  });

  const badge = (status: string) => {
    if (status === "approved" || status === "active") return <span className="px-2 py-0.5 rounded-full bg-success/10 text-success text-[10px] font-bold">مقبول</span>;
    if (status === "rejected" || status === "suspended") return <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px] font-bold">مرفوض</span>;
    return <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-bold">معلّق</span>;
  };

  const tabs = [
    { id: "all", label: "الكل" },
    { id: "pending", label: `طلبات جديدة (${stats.pending || 0})` },
    { id: "merchants", label: "تجار" },
    { id: "couriers", label: "كوريرات" },
    { id: "doctors", label: "أطباء/معامل" },
    { id: "craftsmen", label: "صنايعية" },
    { id: "topups", label: `طلبات شحن (${stats.pendingTopups || 0})` },
    { id: "clinics", label: `العيادات (${stats.totalClinics || 0})` },
    { id: "buses", label: `الباصات (${stats.pendingBuses || 0})` },
    { id: "ads", label: `الإعلانات (${ads.length})` },
    { id: "tools", label: "أدوات الإدارة" },
  ];

  const statCards = [
    { icon: Users, label: "المستخدمين", value: stats.totalUsers, color: "bg-primary" },
    { icon: Clock, label: "انتظار الموافقة", value: stats.pending, color: "bg-accent" },
    { icon: Store, label: "تجار", value: stats.merchants, color: "bg-primary" },
    { icon: Truck, label: "كوريرات", value: stats.couriers, color: "bg-primary" },
    { icon: Wrench, label: "صنايعية", value: stats.craftsmen, color: "bg-primary" },
    { icon: Stethoscope, label: "عيادات", value: stats.totalClinics, color: "bg-primary" },
    { icon: Wallet, label: "طلبات شحن", value: stats.pendingTopups, color: "bg-accent" },
    { icon: ShoppingCart, label: "الطلبات", value: stats.totalOrders, color: "bg-primary" },
  ];

  const updateClinicHour = (idx: number, field: string, value: any) => {
    setClinicWorkingHours(prev => prev.map((h, i) => i === idx ? { ...h, [field]: value } : h));
  };

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">لوحة تحكم الإدارة</h1>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {statCards.map((s, i) => (
            <div key={i} className="bg-card rounded-2xl border border-border p-3 space-y-2">
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center`}>
                <s.icon className="w-4 h-4 text-primary-foreground" />
              </div>
              <p className="text-xl font-bold text-foreground">{loadingData ? "..." : s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Admin Tools Tab */}
        {tab === "tools" && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button onClick={() => setShowAddMerchant(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Store className="w-10 h-10 text-primary mx-auto" />
              <h3 className="font-bold text-foreground">إضافة تاجر جديد</h3>
              <p className="text-xs text-muted-foreground">إنشاء حساب تاجر وتفعيله فوراً</p>
            </button>
            <button onClick={() => setShowAddCourier(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Truck className="w-10 h-10 text-primary mx-auto" />
              <h3 className="font-bold text-foreground">إضافة مندوب جديد</h3>
              <p className="text-xs text-muted-foreground">إنشاء حساب مندوب وتفعيله فوراً</p>
            </button>
            <button onClick={() => setShowAddCraftsman(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Wrench className="w-10 h-10 text-primary mx-auto" />
              <h3 className="font-bold text-foreground">إضافة صنايعي جديد</h3>
              <p className="text-xs text-muted-foreground">إنشاء حساب صنايعي وتفعيله فوراً</p>
            </button>
            <button onClick={() => setShowAddClinic(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Stethoscope className="w-10 h-10 text-primary mx-auto" />
              <h3 className="font-bold text-foreground">إضافة عيادة / معمل</h3>
              <p className="text-xs text-muted-foreground">إضافة عيادة أو معمل تحاليل جديد</p>
            </button>
            <button onClick={() => setShowAddBus(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Bus className="w-10 h-10 text-primary mx-auto" />
              <h3 className="font-bold text-foreground">إضافة باص مدرسة</h3>
              <p className="text-xs text-muted-foreground">إضافة باص جديد وتفعيله فوراً</p>
            </button>
            <button onClick={() => setShowCreditWallet(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <CreditCard className="w-10 h-10 text-accent mx-auto" />
              <h3 className="font-bold text-foreground">شحن محفظة عميل</h3>
              <p className="text-xs text-muted-foreground">إضافة رصيد لمحفظة أي مستخدم</p>
            </button>
            <button onClick={() => { setShowAddAd(true); setTab("ads"); }} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Megaphone className="w-10 h-10 text-primary mx-auto" />
              <h3 className="font-bold text-foreground">إضافة إعلان مميز</h3>
              <p className="text-xs text-muted-foreground">وضع إعلان تاجر في أعلى الصفحة</p>
            </button>
            <button onClick={() => setShowAddProduct(true)} className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-card transition-shadow space-y-3">
              <Package className="w-10 h-10 text-accent mx-auto" />
              <h3 className="font-bold text-foreground">إضافة منتج لتاجر</h3>
              <p className="text-xs text-muted-foreground">إضافة منتجات لأي تاجر</p>
            </button>
          </div>
        )}

        {/* Ads Tab */}
        {tab === "ads" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-foreground">الإعلانات المميزة</h2>
              <Button size="sm" onClick={() => setShowAddAd(true)}><Plus className="w-4 h-4 ml-1" /> إعلان جديد</Button>
            </div>
            {ads.length === 0 ? <p className="text-center text-muted-foreground py-8">لا توجد إعلانات</p> : ads.map((ad: any) => (
              <div key={ad.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-foreground">{ad.title}</p>
                  <p className="text-xs text-muted-foreground">الموضع: {ad.position} • {ad.price_paid} ج.م • {ad.is_active ? "نشط" : "متوقف"}</p>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => toggleAd(ad.id, ad.is_active)} className={ad.is_active ? "text-destructive" : "text-success"}>
                    {ad.is_active ? "إيقاف" : "تفعيل"}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteAd(ad.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Topups Tab */}
        {tab === "topups" && (
          <div className="bg-card rounded-2xl border border-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted">
                <th className="text-right p-3 font-semibold text-muted-foreground">المستخدم</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">المبلغ</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">الطريقة</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">الإيصال</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">الحالة</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">إجراء</th>
              </tr></thead>
              <tbody>
                {topups.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا يوجد</td></tr> : topups.map((t) => (
                  <tr key={t.id} className="border-b border-border hover:bg-muted/50">
                    <td className="p-3 text-xs text-foreground">{t.user_id.slice(0, 8)}...</td>
                    <td className="p-3 font-bold text-foreground">{t.amount} ج.م</td>
                    <td className="p-3 text-xs text-muted-foreground">{t.payment_method === "vodafone_cash" ? "فودافون" : "إنستاباي"}</td>
                    <td className="p-3">{t.receipt_url ? <a href={t.receipt_url} target="_blank" className="text-primary text-xs hover:underline flex items-center gap-1"><Image className="w-3 h-3" /> عرض</a> : "—"}</td>
                    <td className="p-3">{badge(t.status)}</td>
                    <td className="p-3">{t.status === "pending" ? <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-success" onClick={() => handleTopup(t.id, t.user_id, t.amount, "approved")}><CheckCircle className="w-4 h-4" /></Button>
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={() => handleTopup(t.id, t.user_id, t.amount, "rejected")}><XCircle className="w-4 h-4" /></Button>
                    </div> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Clinics Tab */}
        {tab === "clinics" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-foreground">العيادات والمعامل</h2>
              <Button size="sm" onClick={() => setShowAddClinic(true)}><Plus className="w-4 h-4 ml-1" /> إضافة عيادة/معمل</Button>
            </div>
            {clinics.length === 0 ? <p className="text-center text-muted-foreground py-8">لا توجد عيادات</p> : clinics.map((c) => (
              <div key={c.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    {c.type === "lab" ? <FlaskConical className="w-5 h-5 text-primary" /> : <Stethoscope className="w-5 h-5 text-primary" />}
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.type === "lab" ? "معمل" : c.type === "home_visit_only" ? "زيارات منزلية" : "عيادة"} • {c.specialty || "عام"} • {c.address || "—"}
                      {c.home_visits_enabled && <span className="text-primary"> • زيارة منزلية: {c.home_visit_price} ج.م</span>}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {badge(c.status)}
                  {c.status === "active" ? (
                    <Button size="sm" variant="ghost" className="text-destructive text-xs" onClick={() => handleClinicStatus(c.id, "suspended")}>إيقاف</Button>
                  ) : c.status === "pending" ? (
                    <Button size="sm" variant="ghost" className="text-success text-xs" onClick={() => handleClinicStatus(c.id, "active")}>تفعيل</Button>
                  ) : (
                    <Button size="sm" variant="ghost" className="text-success text-xs" onClick={() => handleClinicStatus(c.id, "active")}>تفعيل</Button>
                  )}
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteClinic(c.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Buses Tab */}
        {tab === "buses" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-foreground">الباصات المدرسية</h2>
              <Button size="sm" onClick={() => setShowAddBus(true)}><Plus className="w-4 h-4 ml-1" /> إضافة باص</Button>
            </div>
            {buses.length === 0 ? <p className="text-center text-muted-foreground py-8">لا توجد باصات</p> : buses.map((b: any) => (
              <div key={b.id} className="bg-card rounded-2xl border border-border p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Bus className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{b.bus_name}</p>
                    <p className="text-xs text-muted-foreground">{b.school_name || "—"} • {b.total_seats} مقعد • {b.price_per_seat} ج.م/شهر</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {badge(b.status)}
                  {b.status === "pending" && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="text-success text-xs" onClick={() => handleBusStatus(b.id, "active")}><CheckCircle className="w-4 h-4" /></Button>
                      <Button size="sm" variant="ghost" className="text-destructive text-xs" onClick={() => handleBusStatus(b.id, "rejected")}><XCircle className="w-4 h-4" /></Button>
                    </div>
                  )}
                  {b.status === "active" && (
                    <Button size="sm" variant="ghost" className="text-destructive text-xs" onClick={() => handleBusStatus(b.id, "suspended")}>إيقاف</Button>
                  )}
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteBus(b.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Users Table */}
        {["all", "pending", "merchants", "couriers", "doctors", "craftsmen"].includes(tab) && (
          <div className="bg-card rounded-2xl border border-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted">
                <th className="text-right p-3 font-semibold text-muted-foreground">الاسم</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">الإيميل</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">الرقم القومي</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">النوع</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">المنطقة</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">التليفون</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">الحالة</th>
                <th className="text-right p-3 font-semibold text-muted-foreground">إجراء</th>
              </tr></thead>
              <tbody>
                {loadingData ? <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">جاري التحميل...</td></tr>
                : filteredUsers.length === 0 ? <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">لا يوجد</td></tr>
                : filteredUsers.map((u: any) => (
                  <tr key={u.id} className="border-b border-border hover:bg-muted/50">
                    <td className="p-3 font-medium text-foreground">{u.full_name || "—"}</td>
                    <td className="p-3 text-xs text-muted-foreground" dir="ltr">{u.email || "—"}</td>
                    <td className="p-3 text-xs text-muted-foreground" dir="ltr">{u.national_id || "—"}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">{u.account_type === "merchant" ? "تاجر" : u.account_type === "courier" ? "مندوب" : u.account_type === "doctor" ? "طبيب" : u.account_type === "lab" ? "معمل" : u.account_type === "craftsman" ? "صنايعي" : "عميل"}</span></td>
                    <td className="p-3 text-muted-foreground">{zones.find(z => z.id === u.zone)?.name || u.zone || "—"}</td>
                    <td className="p-3 text-muted-foreground" dir="ltr">{u.phone || "—"}</td>
                    <td className="p-3">{badge(u.approval_status)}</td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        {u.approval_status === "pending" && u.onboarding_completed && u.account_type !== "customer" ? (
                          <>
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-success" onClick={() => handleApproval(u.user_id, "approved")}><CheckCircle className="w-4 h-4" /></Button>
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={() => handleApproval(u.user_id, "rejected")}><XCircle className="w-4 h-4" /></Button>
                          </>
                        ) : null}
                        {u.account_type === "merchant" && (
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-primary" onClick={() => fetchMerchantProducts(u.user_id)} title="عرض المنتجات"><Package className="w-4 h-4" /></Button>
                        )}
                        {["merchant", "courier"].includes(u.account_type) && (
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-accent" onClick={() => viewUserDocs(u)} title="عرض المستندات"><Image className="w-4 h-4" /></Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Merchant Products Modal */}
        {viewingMerchantProducts && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setViewingMerchantProducts(null)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">منتجات التاجر</h3>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setShowAddProduct(true)}><Plus className="w-4 h-4 ml-1" /> إضافة</Button>
                  <button onClick={() => setViewingMerchantProducts(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
                </div>
              </div>
              {merchantProducts.length === 0 ? <p className="text-muted-foreground text-center py-6">لا توجد منتجات</p> : merchantProducts.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between bg-muted/50 rounded-xl p-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {p.image_url && <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                      <div>
                        <p className="font-medium text-foreground text-sm">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.price} ج.م • {p.is_available ? "متاح" : "غير متاح"}</p>
                      </div>
                    </div>
                    <div className="mt-1">
                      {p.approval_status === "approved" && <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full">✅ معتمد</span>}
                      {p.approval_status === "pending" && <span className="text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-2 py-0.5 rounded-full">⏳ في انتظار الموافقة</span>}
                      {p.approval_status === "rejected" && <span className="text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full">❌ مرفوض</span>}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {p.approval_status !== "approved" && (
                      <button onClick={async () => { await supabase.from("products").update({ approval_status: "approved" } as any).eq("id", p.id); toast.success("تم اعتماد المنتج"); fetchMerchantProducts(viewingMerchantProducts!); }} className="px-2 py-1 rounded-lg bg-green-500 text-white text-xs">قبول</button>
                    )}
                    {p.approval_status !== "rejected" && (
                      <button onClick={async () => { await supabase.from("products").update({ approval_status: "rejected" } as any).eq("id", p.id); toast.success("تم رفض المنتج"); fetchMerchantProducts(viewingMerchantProducts!); }} className="px-2 py-1 rounded-lg bg-red-500 text-white text-xs">رفض</button>
                    )}
                    <button onClick={() => deleteProduct(p.id)} className="px-2 py-1 rounded-lg bg-destructive text-destructive-foreground text-xs">حذف</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Document Viewer Modal */}
        {viewingDocs && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setViewingDocs(null)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">مستندات {viewingDocs.full_name || "المستخدم"}</h3>
                <button onClick={() => setViewingDocs(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              {Object.keys(docUrls).length === 0 ? (
                <p className="text-muted-foreground text-center py-6">لا توجد مستندات مرفوعة</p>
              ) : (
                <div className="space-y-4">
                  {Object.entries(docUrls).map(([label, url]) => (
                    <div key={label} className="space-y-2">
                      <p className="text-sm font-medium text-foreground">{label}</p>
                      <img src={url} alt={label} className="w-full rounded-xl border border-border object-contain max-h-64" />
                      <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">فتح في نافذة جديدة</a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Add Merchant Modal */}
        {showAddMerchant && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddMerchant(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة تاجر جديد</h3>
                <button onClick={() => setShowAddMerchant(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="الاسم الكامل *" value={merchantForm.full_name} onChange={e => setMerchantForm(f => ({ ...f, full_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="البريد الإلكتروني *" value={merchantForm.email} onChange={e => setMerchantForm(f => ({ ...f, email: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="كلمة المرور *" type="password" value={merchantForm.password} onChange={e => setMerchantForm(f => ({ ...f, password: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="اسم المتجر" value={merchantForm.store_name} onChange={e => setMerchantForm(f => ({ ...f, store_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="رقم الهاتف" value={merchantForm.phone} onChange={e => setMerchantForm(f => ({ ...f, phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <select value={merchantForm.zone} onChange={e => setMerchantForm(f => ({ ...f, zone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <Button onClick={addMerchant} className="w-full bg-gradient-teal text-primary-foreground font-bold"><Save className="w-4 h-4 ml-1" /> إضافة التاجر</Button>
            </div>
          </div>
        )}

        {/* Add Courier Modal */}
        {showAddCourier && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddCourier(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة مندوب جديد</h3>
                <button onClick={() => setShowAddCourier(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="الاسم الكامل *" value={courierForm.full_name} onChange={e => setCourierForm(f => ({ ...f, full_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="البريد الإلكتروني *" value={courierForm.email} onChange={e => setCourierForm(f => ({ ...f, email: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="كلمة المرور *" type="password" value={courierForm.password} onChange={e => setCourierForm(f => ({ ...f, password: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="رقم الهاتف" value={courierForm.phone} onChange={e => setCourierForm(f => ({ ...f, phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <select value={courierForm.vehicle_type} onChange={e => setCourierForm(f => ({ ...f, vehicle_type: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                <option value="motorcycle">موتوسيكل</option>
                <option value="bicycle">عجلة</option>
                <option value="car">سيارة</option>
                <option value="walk">مشي</option>
              </select>
              <select value={courierForm.zone} onChange={e => setCourierForm(f => ({ ...f, zone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <Button onClick={addCourier} className="w-full bg-gradient-teal text-primary-foreground font-bold"><Save className="w-4 h-4 ml-1" /> إضافة المندوب</Button>
            </div>
          </div>
        )}

        {/* Add Craftsman Modal */}
        {showAddCraftsman && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddCraftsman(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة صنايعي جديد</h3>
                <button onClick={() => setShowAddCraftsman(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="الاسم الكامل *" value={craftsmanForm.full_name} onChange={e => setCraftsmanForm(f => ({ ...f, full_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="البريد الإلكتروني *" value={craftsmanForm.email} onChange={e => setCraftsmanForm(f => ({ ...f, email: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="كلمة المرور *" type="password" value={craftsmanForm.password} onChange={e => setCraftsmanForm(f => ({ ...f, password: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="رقم الهاتف" value={craftsmanForm.phone} onChange={e => setCraftsmanForm(f => ({ ...f, phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <select value={craftsmanForm.craft_type} onChange={e => setCraftsmanForm(f => ({ ...f, craft_type: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                {craftTypes.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}
              </select>
              <textarea placeholder="نبذة عن الصنايعي (اختياري)" value={craftsmanForm.bio} onChange={e => setCraftsmanForm(f => ({ ...f, bio: e.target.value }))} rows={2} className="w-full px-4 py-2 rounded-xl border border-input bg-background text-foreground text-sm resize-none" />
              <select value={craftsmanForm.zone} onChange={e => setCraftsmanForm(f => ({ ...f, zone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <Button onClick={addCraftsman} className="w-full bg-gradient-teal text-primary-foreground font-bold"><Save className="w-4 h-4 ml-1" /> إضافة الصنايعي</Button>
            </div>
          </div>
        )}

        {/* Add Product Modal */}
        {showAddProduct && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddProduct(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة منتج</h3>
                <button onClick={() => setShowAddProduct(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              {!selectedMerchantId && (
                <select value={selectedMerchantId} onChange={e => setSelectedMerchantId(e.target.value)} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                  <option value="">اختر التاجر</option>
                  {users.filter(u => u.account_type === "merchant").map(u => (
                    <option key={u.user_id} value={u.user_id}>{u.full_name || u.user_id.slice(0, 8)}</option>
                  ))}
                </select>
              )}
              <input placeholder="اسم المنتج *" value={productForm.name} onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="السعر *" type="number" value={productForm.price} onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="الوصف" value={productForm.description} onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="القسم" value={productForm.category} onChange={e => setProductForm(f => ({ ...f, category: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <Button onClick={addProductForMerchant} className="w-full bg-gradient-teal text-primary-foreground font-bold"><Save className="w-4 h-4 ml-1" /> إضافة المنتج</Button>
            </div>
          </div>
        )}

        {/* Credit Wallet Modal */}
        {showCreditWallet && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowCreditWallet(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">شحن محفظة عميل</h3>
                <button onClick={() => setShowCreditWallet(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <select value={creditForm.userId} onChange={e => setCreditForm(f => ({ ...f, userId: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                <option value="">اختر المستخدم</option>
                {users.map(u => (
                  <option key={u.user_id} value={u.user_id}>{u.full_name || u.user_id.slice(0, 8)} ({u.account_type === "merchant" ? "تاجر" : u.account_type === "courier" ? "مندوب" : "عميل"})</option>
                ))}
              </select>
              <input placeholder="المبلغ *" type="number" value={creditForm.amount} onChange={e => setCreditForm(f => ({ ...f, amount: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="السبب (اختياري)" value={creditForm.reason} onChange={e => setCreditForm(f => ({ ...f, reason: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <Button onClick={creditWallet} className="w-full bg-gradient-gold text-accent-foreground font-bold"><CreditCard className="w-4 h-4 ml-1" /> شحن المحفظة</Button>
            </div>
          </div>
        )}

        {/* Add Ad Modal */}
        {showAddAd && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddAd(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة إعلان مميز</h3>
                <button onClick={() => setShowAddAd(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="عنوان الإعلان *" value={adForm.title} onChange={e => setAdForm(f => ({ ...f, title: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="رابط الإعلان" value={adForm.link_url} onChange={e => setAdForm(f => ({ ...f, link_url: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <input placeholder="رابط الصورة" value={adForm.image_url} onChange={e => setAdForm(f => ({ ...f, image_url: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <select value={adForm.position} onChange={e => setAdForm(f => ({ ...f, position: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                <option value="top">أعلى الصفحة</option>
                <option value="middle">منتصف الصفحة</option>
                <option value="bottom">أسفل الصفحة</option>
              </select>
              <input placeholder="المبلغ المدفوع" type="number" value={adForm.price_paid} onChange={e => setAdForm(f => ({ ...f, price_paid: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <select value={adForm.merchant_id} onChange={e => setAdForm(f => ({ ...f, merchant_id: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                <option value="">اختياري: ربط بتاجر</option>
                {users.filter(u => u.account_type === "merchant").map(u => (
                  <option key={u.user_id} value={u.user_id}>{u.full_name || u.user_id.slice(0, 8)}</option>
                ))}
              </select>
              <Button onClick={addAd} className="w-full bg-gradient-gold text-accent-foreground font-bold"><Megaphone className="w-4 h-4 ml-1" /> إضافة الإعلان</Button>
            </div>
          </div>
        )}

        {/* Add Clinic Modal */}
        {showAddClinic && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddClinic(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة عيادة / معمل</h3>
                <button onClick={() => setShowAddClinic(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="اسم العيادة / المعمل *" value={clinicForm.name} onChange={e => setClinicForm(f => ({ ...f, name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <select value={clinicForm.type} onChange={e => setClinicForm(f => ({ ...f, type: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                <option value="doctor">عيادة طبيب</option>
                <option value="lab">معمل تحاليل</option>
                <option value="home_visit_only">زيارات منزلية فقط</option>
              </select>
              <input placeholder="التخصص" value={clinicForm.specialty} onChange={e => setClinicForm(f => ({ ...f, specialty: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="العنوان" value={clinicForm.address} onChange={e => setClinicForm(f => ({ ...f, address: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="رقم الهاتف" value={clinicForm.phone} onChange={e => setClinicForm(f => ({ ...f, phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">مدة الكشف (دقيقة)</label>
                <input type="number" value={clinicForm.slot_duration_minutes} onChange={e => setClinicForm(f => ({ ...f, slot_duration_minutes: parseInt(e.target.value) || 15 }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={clinicForm.home_visits_enabled} onChange={e => setClinicForm(f => ({ ...f, home_visits_enabled: e.target.checked }))} className="rounded" />
                <span className="text-sm font-bold text-foreground">تفعيل الزيارة المنزلية</span>
              </label>
              {clinicForm.home_visits_enabled && (
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">سعر الزيارة المنزلية (ج.م)</label>
                  <input type="number" value={clinicForm.home_visit_price} onChange={e => setClinicForm(f => ({ ...f, home_visit_price: parseInt(e.target.value) || 0 }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
                </div>
              )}
              <div className="space-y-3">
                <label className="text-sm font-bold text-foreground block">مواعيد العمل</label>
                {clinicWorkingHours.map((h, idx) => (
                  <div key={h.day} className="flex items-center gap-2">
                    <label className="flex items-center gap-2 min-w-[80px]">
                      <input type="checkbox" checked={h.enabled} onChange={e => updateClinicHour(idx, "enabled", e.target.checked)} className="rounded" />
                      <span className="text-sm text-foreground">{dayLabelsAr[h.day]}</span>
                    </label>
                    {h.enabled && (
                      <>
                        <Input type="time" value={h.start} onChange={e => updateClinicHour(idx, "start", e.target.value)} className="w-28 text-sm" />
                        <span className="text-muted-foreground text-xs">إلى</span>
                        <Input type="time" value={h.end} onChange={e => updateClinicHour(idx, "end", e.target.value)} className="w-28 text-sm" />
                      </>
                    )}
                  </div>
                ))}
              </div>
              <Button onClick={addClinic} className="w-full bg-gradient-teal text-primary-foreground font-bold"><Save className="w-4 h-4 ml-1" /> إضافة</Button>
            </div>
          </div>
        )}

        {/* Add Bus Modal */}
        {showAddBus && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setShowAddBus(false)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">إضافة باص مدرسة</h3>
                <button onClick={() => setShowAddBus(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <input placeholder="اسم الباص *" value={busForm.bus_name} onChange={e => setBusForm(f => ({ ...f, bus_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="اسم المدرسة" value={busForm.school_name} onChange={e => setBusForm(f => ({ ...f, school_name: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="وصف المسار" value={busForm.route_description} onChange={e => setBusForm(f => ({ ...f, route_description: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="عدد المقاعد" type="number" value={busForm.total_seats} onChange={e => setBusForm(f => ({ ...f, total_seats: parseInt(e.target.value) || 30 }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="السعر لكل مقعد/شهر (ج.م)" type="number" value={busForm.price_per_seat} onChange={e => setBusForm(f => ({ ...f, price_per_seat: parseInt(e.target.value) || 0 }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" />
              <input placeholder="رقم الهاتف" value={busForm.phone} onChange={e => setBusForm(f => ({ ...f, phone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm" dir="ltr" />
              <select value={busForm.zone} onChange={e => setBusForm(f => ({ ...f, zone: e.target.value }))} className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground text-sm">
                {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
              <Button onClick={addBus} className="w-full bg-gradient-teal text-primary-foreground font-bold"><Save className="w-4 h-4 ml-1" /> إضافة الباص</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
