import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Truck, MapPin, CheckCircle, Navigation, ToggleLeft, ToggleRight } from "lucide-react";

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  delivery_fee: number;
  items: any[];
  created_at: string;
  delivery_address: string | null;
  customer_id: string;
  merchant_id: string;
  notes: string | null;
  zone: string | null;
}

const CourierDashboard = () => {
  const { user, profile, loading } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [tab, setTab] = useState<"available" | "my">("available");
  const [isAvailable, setIsAvailable] = useState<boolean>(true);

  useEffect(() => {
    if (user) {
      fetchAvailability();
      fetchOrders();
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("courier-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => fetchOrders())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    const [availRes, myRes] = await Promise.all([
      supabase.from("orders").select("*").eq("status", "ready").is("courier_id", null).order("created_at", { ascending: false }),
      supabase.from("orders").select("*").eq("courier_id", user.id).in("status", ["picked_up", "ready"]).order("created_at", { ascending: false }),
    ]);
    setAvailableOrders((availRes.data as Order[]) || []);
    setMyOrders((myRes.data as Order[]) || []);
    setLoadingOrders(false);
  };

  const fetchAvailability = async () => {
    if (!user) return;
    const { data, error } = await supabase.from("courier_profiles").select("is_available").eq("user_id", user.id).single();
    if (!error) setIsAvailable(Boolean((data as any)?.is_available));
  };

  const toggleAvailability = async () => {
    if (!user) return;
    const next = !isAvailable;
    setIsAvailable(next);
    const { error } = await supabase.from("courier_profiles").update({ is_available: next } as any).eq("user_id", user.id);
    if (error) {
      setIsAvailable(!next);
      toast.error(error.message);
    } else {
      toast.success(next ? "تم تفعيل الاستلام" : "تم إيقاف الاستلام");
    }
  };

  const acceptDelivery = async (orderId: string) => {
    if (!user) return;
    if (!isAvailable) return toast.error("فعّل الحالة إلى (متاح) لاستلام الطلبات");
    const { error } = await supabase
      .from("orders")
      .update({ courier_id: user.id, status: "picked_up", picked_up_at: new Date().toISOString() })
      .eq("id", orderId);
    if (error) toast.error(error.message);
    else {
      toast.success("تم حجز الطلب للتوصيل!");
      fetchOrders();
    }
  };

  const markDelivered = async (orderId: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: "delivered", delivered_at: new Date().toISOString() })
      .eq("id", orderId);
    if (error) toast.error(error.message);
    else {
      toast.success("تم تأكيد التوصيل!");
      fetchOrders();
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const orders = tab === "available" ? availableOrders : myOrders;

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Truck className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">لوحة المندوب</h1>
            </div>
            <button
              onClick={toggleAvailability}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-bold transition-colors ${
                isAvailable ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-950/30 dark:border-green-900/40 dark:text-green-400" : "bg-muted border-border text-muted-foreground"
              }`}
            >
              {isAvailable ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
              {isAvailable ? "متاح" : "غير متاح"}
            </button>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-4 max-w-2xl">
        {/* Tabs */}
        <div className="flex gap-2">
          {[
            { id: "available" as const, label: `طلبات متاحة (${availableOrders.length})` },
            { id: "my" as const, label: `طلباتي (${myOrders.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loadingOrders ? (
          <div className="flex items-center justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <Truck className="w-16 h-16 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-bold text-foreground">{tab === "available" ? "لا يوجد طلبات متاحة حالياً" : "لا يوجد طلبات"}</h2>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-foreground">#{order.order_number}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString("ar-EG", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <span className="text-lg font-bold text-accent">{order.delivery_fee} ج.م</span>
              </div>

              {order.delivery_address && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary" />
                  {order.delivery_address}
                </div>
              )}

              <div className="border-t border-border pt-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">إجمالي الطلب: {order.total} ج.م</span>
                {tab === "available" ? (
                  <Button size="sm" onClick={() => acceptDelivery(order.id)} disabled={!isAvailable} className="bg-gradient-teal text-primary-foreground">
                    <Navigation className="w-4 h-4 ml-1" />
                    استلام الطلب
                  </Button>
                ) : order.status === "picked_up" ? (
                  <Button size="sm" onClick={() => markDelivered(order.id)} className="bg-gradient-gold text-accent-foreground">
                    <CheckCircle className="w-4 h-4 ml-1" />
                    تأكيد التوصيل
                  </Button>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CourierDashboard;
