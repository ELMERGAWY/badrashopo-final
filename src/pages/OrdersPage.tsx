import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { ShoppingBag, Clock, CheckCircle, Truck, XCircle, Package } from "lucide-react";

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  delivery_fee: number;
  items: any[];
  created_at: string;
  delivery_address: string | null;
  merchant_id: string;
  courier_id: string | null;
}

const statusMap: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "في الانتظار", color: "text-accent", icon: Clock },
  accepted: { label: "تم القبول", color: "text-primary", icon: CheckCircle },
  preparing: { label: "جاري التحضير", color: "text-primary", icon: Package },
  ready: { label: "جاهز للتوصيل", color: "text-accent", icon: Package },
  picked_up: { label: "في الطريق", color: "text-primary", icon: Truck },
  delivered: { label: "تم التوصيل", color: "text-success", icon: CheckCircle },
  cancelled: { label: "ملغي", color: "text-destructive", icon: XCircle },
};

const OrdersPage = () => {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => fetchOrders()
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoadingOrders(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" />;

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">طلباتي</h1>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-4 max-w-2xl">
        {loadingOrders ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-bold text-foreground">لا يوجد طلبات</h2>
            <p className="text-muted-foreground">ابدأ بالتسوق من المتاجر القريبة منك</p>
          </div>
        ) : (
          orders.map((order) => {
            const st = statusMap[order.status] || statusMap.pending;
            const StIcon = st.icon;
            return (
              <div key={order.id} className="bg-card rounded-2xl border border-border p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-foreground">#{order.order_number}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString("ar-EG", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <div className={`flex items-center gap-1 px-3 py-1 rounded-full bg-muted ${st.color}`}>
                    <StIcon className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold">{st.label}</span>
                  </div>
                </div>

                {order.items && (order.items as any[]).length > 0 && (
                  <div className="space-y-1">
                    {(order.items as any[]).map((item: any, i: number) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{item.name} × {item.qty}</span>
                        <span className="text-foreground font-medium">{item.price * item.qty} ج.م</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-border pt-2 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">التوصيل: {order.delivery_fee} ج.م</span>
                  <span className="text-lg font-bold text-foreground">{order.total} ج.م</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
