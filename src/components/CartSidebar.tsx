import { useEffect, useMemo, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/context/cart";
import { Minus, Plus, ShoppingCart, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type ShippingRate = { village: string; rate: number; zone: string };
type AvailableCourier = { user_id: string; full_name: string | null; phone: string | null; zone: string | null; delivery_price: number | null; vehicle_type: string | null };

const DEFAULT_ZONE = "badrashin";

export default function CartSidebar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const cart = useCart();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [village, setVillage] = useState<string>("");
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [couriers, setCouriers] = useState<AvailableCourier[]>([]);
  const [selectedCourierId, setSelectedCourierId] = useState<string>("");
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    if (!cart.isOpen) return;
    let cancelled = false;

    const load = async () => {
      setLoadingMeta(true);
      const [ratesRes, couriersRes] = await Promise.all([
        supabase
          .from("shipping_rates")
          .select("zone, village, rate")
          .eq("zone", DEFAULT_ZONE)
          .eq("is_active", true)
          .order("rate", { ascending: true })
          .returns<ShippingRate[]>(),
        supabase
          .from("available_couriers")
          .select("user_id, full_name, phone, zone, delivery_price, vehicle_type")
          .order("delivery_price", { ascending: true })
          .returns<AvailableCourier[]>(),
      ]);
      if (cancelled) return;
      setShippingRates(ratesRes.data ?? []);
      setCouriers(couriersRes.data ?? []);
      setLoadingMeta(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [cart.isOpen]);

  const shippingFee = useMemo(() => {
    if (!village) return null;
    const found = shippingRates.find((r) => r.village === village);
    return found?.rate ?? null;
  }, [shippingRates, village]);

  const courierFee = useMemo(() => {
    if (!selectedCourierId) return null;
    const found = couriers.find((c) => c.user_id === selectedCourierId);
    const v = found?.delivery_price;
    return typeof v === "number" ? v : null;
  }, [couriers, selectedCourierId]);

  const deliveryFee = courierFee ?? shippingFee ?? 15;
  const total = cart.subtotal + deliveryFee;

  const placeOrder = async () => {
    if (cart.state.items.length === 0 || !cart.state.merchantId) return;
    if (!user) {
      cart.close();
      navigate("/auth");
      return;
    }
    if (!deliveryAddress.trim()) return toast.error("أدخل عنوان التوصيل");
    if (!village) return toast.error("اختر القرية / المنطقة للتوصيل");
    if (shippingFee == null) return toast.error("لا توجد تكلفة توصيل لهذه المنطقة");

    setOrdering(true);
    const items = cart.state.items.map((c) => ({
      name: c.product.name,
      qty: c.qty,
      price: c.product.price,
      product_id: c.product.id,
      image_url: c.product.image_url ?? null,
    }));

    const payload = {
      customer_id: user.id,
      merchant_id: cart.state.merchantId,
      items,
      subtotal: cart.subtotal,
      delivery_fee: deliveryFee,
      total,
      delivery_address: deliveryAddress.trim(),
      delivery_village: village,
      zone: DEFAULT_ZONE,
      requested_courier_id: selectedCourierId || null,
      notes: notes.trim() || null,
    } satisfies Database["public"]["Tables"]["orders"]["Insert"];

    const { error } = await supabase.from("orders").insert(payload);

    if (error) {
      toast.error(error.message);
      setOrdering(false);
      return;
    }

    toast.success("تم إرسال الطلب بنجاح!");
    cart.clear();
    cart.close();
    setDeliveryAddress("");
    setNotes("");
    setVillage("");
    setSelectedCourierId("");
    setOrdering(false);
    navigate("/orders");
  };

  return (
    <Sheet open={cart.isOpen} onOpenChange={(open) => (open ? cart.open() : cart.close())}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            السلة
          </SheetTitle>
        </SheetHeader>

        {cart.state.items.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">السلة فارغة</div>
        ) : (
          <div className="flex flex-col h-[calc(100vh-64px)]">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.state.items.map(({ product, qty }) => (
                <div key={product.id} className="flex items-center gap-3 bg-muted/40 rounded-2xl p-3">
                  <div className="w-14 h-14 rounded-xl bg-card border border-border overflow-hidden shrink-0 flex items-center justify-center">
                    {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /> : <ShoppingCart className="w-5 h-5 text-muted-foreground/40" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground text-sm line-clamp-2">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.price} ج.م</p>
                    <p className="text-xs text-muted-foreground mt-1">الإجمالي: {product.price * qty} ج.م</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => cart.decrement(product.id)} className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-bold text-foreground">{qty}</span>
                      <button onClick={() => cart.increment(product.id)} className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button onClick={() => cart.remove(product.id)} className="text-destructive text-xs hover:underline flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2 border-t border-border space-y-3">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">عنوان التوصيل</p>
                  <Input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="العنوان بالتفصيل *" className="rounded-xl" />
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">قرية / منطقة (البدرشين)</p>
                  <select value={village} onChange={(e) => setVillage(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-input bg-background text-foreground text-sm">
                    <option value="">اختر</option>
                    {shippingRates.map((r) => (
                      <option key={r.village} value={r.village}>
                        {r.village} — {r.rate} ج.م
                      </option>
                    ))}
                  </select>
                  {loadingMeta && <p className="text-xs text-muted-foreground">جاري تحميل أسعار التوصيل...</p>}
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">اختر مندوب (متاح)</p>
                  <select value={selectedCourierId} onChange={(e) => setSelectedCourierId(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-input bg-background text-foreground text-sm">
                    <option value="">بدون اختيار (سيتم تعيين أقرب مندوب لاحقاً)</option>
                    {couriers.map((c) => (
                      <option key={c.user_id} value={c.user_id}>
                        {(c.full_name || "مندوب")} {c.delivery_price ? `— ${c.delivery_price} ج.م` : ""} {c.vehicle_type ? `(${c.vehicle_type})` : ""}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">اختيار المندوب يضمن محاولة تعيينه تلقائياً عند تجهيز الطلب.</p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">ملاحظات (اختياري)</p>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm resize-none" placeholder="مثال: الدور الرابع، بجوار..." />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border bg-card space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>المنتجات</span>
                  <span>{cart.subtotal} ج.م</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Truck className="w-4 h-4" />
                    التوصيل
                  </span>
                  <span>{deliveryFee} ج.م</span>
                </div>
                <div className="flex justify-between text-lg font-black text-foreground">
                  <span>الإجمالي</span>
                  <span>{total} ج.م</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => cart.clear()}>
                  تفريغ
                </Button>
                <Button className="flex-1 rounded-xl bg-gradient-teal text-primary-foreground font-bold" onClick={placeOrder} disabled={ordering}>
                  {ordering ? "جاري الإرسال..." : "تأكيد الطلب"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

