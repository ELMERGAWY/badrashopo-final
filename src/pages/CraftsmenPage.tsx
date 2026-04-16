import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Wrench, MapPin, Star, Lock, Search, Filter } from "lucide-react";

const craftTypes = [
  { id: "plumber", ar: "سباك", en: "Plumber" },
  { id: "electrician", ar: "كهربائي", en: "Electrician" },
  { id: "painter", ar: "نقاش", en: "Painter" },
  { id: "carpenter", ar: "نجار", en: "Carpenter" },
  { id: "tiler", ar: "مبلّط", en: "Tiler" },
  { id: "ac_technician", ar: "فني تكييف", en: "AC Technician" },
  { id: "welder", ar: "لحّام", en: "Welder" },
  { id: "mason", ar: "بنّاء", en: "Mason" },
  { id: "aluminium", ar: "ألوميتال", en: "Aluminium" },
  { id: "general", ar: "مرمة عامة", en: "General Renovation" },
];

const CraftsmenPage = () => {
  const { user } = useAuth();
  const { t, lang: language } = useLanguage();
  const [craftsmen, setCraftsmen] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [checkingSub, setCheckingSub] = useState(true);
  const [selectedType, setSelectedType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCraftsman, setSelectedCraftsman] = useState<any>(null);
  const [orderDesc, setOrderDesc] = useState("");
  const [orderingService, setOrderingService] = useState<string | null>(null);

  useEffect(() => {
    fetchCraftsmen();
    if (user) checkSubscription();
    else setCheckingSub(false);
  }, [user]);

  const checkSubscription = async () => {
    const { data } = await (supabase.from("craftsman_subscriptions") as any)
      .select("*")
      .eq("user_id", user!.id)
      .gte("expires_at", new Date().toISOString())
      .order("expires_at", { ascending: false })
      .limit(1);
    setHasSubscription(data && data.length > 0);
    setCheckingSub(false);
  };

  const fetchCraftsmen = async () => {
    const { data } = await (supabase.from("craftsman_profiles") as any)
      .select("*")
      .eq("status", "approved");
    setCraftsmen(data || []);

    if (data && data.length > 0) {
      const ids = data.map((c: any) => c.id);
      const { data: svcData } = await (supabase.from("craftsman_services") as any)
        .select("*")
        .in("craftsman_id", ids)
        .eq("is_active", true);
      setServices(svcData || []);
    }
    setLoading(false);
  };

  const subscribe = async () => {
    if (!user) return toast.error(language === "ar" ? "سجّل دخول أولاً" : "Login first");
    
    // Check wallet balance
    const { data: wallet } = await supabase.from("wallets").select("id, balance").eq("user_id", user.id).single();
    if (!wallet || wallet.balance < 50) {
      return toast.error(language === "ar" ? "رصيد المحفظة غير كافي. اشحن 50 ج.م على الأقل" : "Insufficient wallet balance. Top up at least 50 EGP");
    }

    // Deduct and create subscription
    await supabase.from("wallets").update({ balance: wallet.balance - 50 }).eq("user_id", user.id);
    await (supabase.from("wallet_transactions") as any).insert({
      wallet_id: wallet.id, user_id: user.id, amount: -50, balance_after: wallet.balance - 50,
      type: "craftsman_subscription", description: language === "ar" ? "اشتراك عرض الصنايعية - 3 أيام" : "Craftsmen viewing subscription - 3 days",
    });

    const now = new Date();
    const expires = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    await (supabase.from("craftsman_subscriptions") as any).insert({
      user_id: user.id, amount_paid: 50, starts_at: now.toISOString(), expires_at: expires.toISOString(),
    });

    setHasSubscription(true);
    toast.success(language === "ar" ? "تم تفعيل الاشتراك لمدة 3 أيام!" : "Subscription activated for 3 days!");
  };

  const placeOrder = async (craftsmanId: string, serviceId: string | null) => {
    if (!user) return toast.error(language === "ar" ? "سجّل دخول أولاً" : "Login first");
    
    const svc = serviceId ? services.find((s: any) => s.id === serviceId) : null;
    
    await (supabase.from("craftsman_orders") as any).insert({
      craftsman_id: craftsmanId,
      customer_id: user.id,
      service_id: serviceId,
      description: orderDesc || (svc?.service_name || ""),
      total_price: svc?.price_per_unit || 0,
      commission: 20,
    });

    toast.success(language === "ar" ? "تم إرسال الطلب للصنايعي!" : "Order sent to craftsman!");
    setOrderingService(null);
    setOrderDesc("");
    setSelectedCraftsman(null);
  };

  const filtered = craftsmen.filter((c: any) => {
    if (selectedType !== "all" && c.craft_type !== selectedType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return c.bio?.toLowerCase().includes(q) || c.craft_type?.toLowerCase().includes(q) || c.residence_area?.toLowerCase().includes(q);
    }
    return true;
  });

  const getCraftLabel = (type: string) => {
    const ct = craftTypes.find(c => c.id === type);
    return ct ? (language === "ar" ? ct.ar : ct.en) : type;
  };

  const isAr = language === "ar";

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-gradient-teal py-8">
        <div className="container text-center space-y-2">
          <Wrench className="w-10 h-10 text-primary-foreground mx-auto" />
          <h1 className="text-2xl font-bold text-primary-foreground">
            {isAr ? "صنايعية ومقدمي خدمات" : "Craftsmen & Service Providers"}
          </h1>
          <p className="text-primary-foreground/80 text-sm">
            {isAr ? "سباكة، كهرباء، نقاشة، نجارة، مرمة — كل الحرف في مكان واحد" : "Plumbing, electrical, painting, carpentry, renovation — all crafts in one place"}
          </p>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={isAr ? "ابحث عن صنايعي..." : "Search craftsmen..."}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="h-10 px-4 rounded-xl border border-input bg-background text-foreground text-sm"
          >
            <option value="all">{isAr ? "كل الحرف" : "All Crafts"}</option>
            {craftTypes.map(ct => (
              <option key={ct.id} value={ct.id}>{isAr ? ct.ar : ct.en}</option>
            ))}
          </select>
        </div>

        {/* Subscription gate */}
        {!hasSubscription && !checkingSub && (
          <div className="bg-accent/5 border-2 border-accent/30 rounded-2xl p-6 text-center space-y-4">
            <Lock className="w-12 h-12 text-accent mx-auto" />
            <h2 className="text-lg font-bold text-foreground">
              {isAr ? "اشترك لعرض الصنايعية" : "Subscribe to View Craftsmen"}
            </h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              {isAr 
                ? "ادفع 50 ج.م من محفظتك واحصل على اشتراك 3 أيام لعرض كل الصنايعية والتواصل معهم. بعد إتمام أول طلب يُرد لك 25 ج.م، وبعد كل طلب إضافي يُرد 5 ج.م."
                : "Pay 50 EGP from your wallet for a 3-day subscription to view all craftsmen and contact them. After completing your first order, you get 25 EGP back. Each additional order refunds 5 EGP."
              }
            </p>
            <Button onClick={subscribe} className="bg-gradient-gold text-accent-foreground font-bold px-8">
              {isAr ? "اشترك الآن — 50 ج.م" : "Subscribe Now — 50 EGP"}
            </Button>
          </div>
        )}

        {/* Craftsmen list */}
        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">{isAr ? "لا يوجد صنايعية متاحين حالياً" : "No craftsmen available"}</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c: any) => {
              const cServices = services.filter((s: any) => s.craftsman_id === c.id);
              return (
                <div key={c.id} className={`bg-card rounded-2xl border border-border overflow-hidden transition-shadow hover:shadow-card ${!hasSubscription ? "blur-sm pointer-events-none select-none" : ""}`}>
                  {/* Portfolio images */}
                  {c.portfolio_images && c.portfolio_images.length > 0 && (
                    <div className="flex gap-1 h-32 overflow-hidden">
                      {c.portfolio_images.slice(0, 3).map((img: string, i: number) => (
                        <img key={i} src={img} alt="" className="flex-1 object-cover" />
                      ))}
                    </div>
                  )}
                  
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                        {getCraftLabel(c.craft_type)}
                      </span>
                      {c.residence_area && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" /> {c.residence_area}
                        </span>
                      )}
                    </div>

                    {c.bio && <p className="text-sm text-foreground leading-relaxed">{c.bio}</p>}

                    {/* Services & pricing */}
                    {cServices.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-muted-foreground">{isAr ? "الخدمات والأسعار:" : "Services & Pricing:"}</p>
                        {cServices.map((svc: any) => (
                          <div key={svc.id} className="flex items-center justify-between bg-muted/50 rounded-xl p-2">
                            <div>
                              <p className="text-sm font-medium text-foreground">{svc.service_name}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {svc.pricing_unit === "meter" ? (isAr ? "بالمتر" : "Per meter") :
                                 svc.pricing_unit === "point" ? (isAr ? "بالنقطة" : "Per point") :
                                 svc.pricing_unit === "daily" ? (isAr ? "يومية" : "Daily rate") :
                                 svc.pricing_unit === "renovation" ? (isAr ? "مرمة (لوت)" : "Renovation bundle") :
                                 svc.pricing_unit}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-primary">{svc.price_per_unit} {isAr ? "ج.م" : "EGP"}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <Button
                      size="sm"
                      className="w-full bg-gradient-teal text-primary-foreground"
                      onClick={() => setSelectedCraftsman(c)}
                    >
                      {isAr ? "اطلب الصنايعي" : "Request Craftsman"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Order Modal */}
        {selectedCraftsman && hasSubscription && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-end sm:items-center justify-center" onClick={() => setSelectedCraftsman(null)}>
            <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 space-y-4" onClick={e => e.stopPropagation()}>
              <h3 className="font-bold text-foreground text-lg">{isAr ? "طلب صنايعي" : "Request Craftsman"}</h3>
              <p className="text-sm text-muted-foreground">{getCraftLabel(selectedCraftsman.craft_type)} — {selectedCraftsman.residence_area || ""}</p>
              
              {services.filter((s: any) => s.craftsman_id === selectedCraftsman.id).length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-bold text-foreground">{isAr ? "اختر الخدمة:" : "Choose service:"}</p>
                  {services.filter((s: any) => s.craftsman_id === selectedCraftsman.id).map((svc: any) => (
                    <button
                      key={svc.id}
                      onClick={() => setOrderingService(svc.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                        orderingService === svc.id ? "border-primary bg-primary/5" : "border-border"
                      }`}
                    >
                      <div className="text-start">
                        <p className="font-medium text-foreground text-sm">{svc.service_name}</p>
                        <p className="text-[10px] text-muted-foreground">{svc.description || ""}</p>
                      </div>
                      <span className="font-bold text-primary text-sm">{svc.price_per_unit} {isAr ? "ج.م" : "EGP"}</span>
                    </button>
                  ))}
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-foreground">{isAr ? "وصف المطلوب:" : "Describe what you need:"}</label>
                <textarea
                  value={orderDesc}
                  onChange={e => setOrderDesc(e.target.value)}
                  rows={3}
                  className="w-full mt-1 rounded-xl border border-input bg-background p-3 text-sm text-foreground"
                  placeholder={isAr ? "مثال: محتاج سباك يصلح حنفية في المطبخ..." : "Example: Need a plumber to fix a kitchen faucet..."}
                />
              </div>

              <div className="bg-accent/5 border border-accent/20 rounded-xl p-3 text-xs text-muted-foreground">
                ⚠️ {isAr 
                  ? "عمولة المنصة: 20 ج.م على الصنايعي عند قبول الطلب. بعد إتمام أول طلب يُرد لك 25 ج.م في محفظتك."
                  : "Platform fee: 20 EGP charged to craftsman upon acceptance. After your first completed order, 25 EGP is refunded to your wallet."
                }
              </div>

              <Button
                className="w-full bg-gradient-teal text-primary-foreground font-bold"
                onClick={() => placeOrder(selectedCraftsman.id, orderingService)}
              >
                {isAr ? "إرسال الطلب" : "Send Request"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CraftsmenPage;
