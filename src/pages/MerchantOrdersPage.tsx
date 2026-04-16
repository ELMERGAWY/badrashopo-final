import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Package, Clock, CheckCircle, Truck, MapPin, Phone } from "lucide-react";

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  delivery_fee: number;
  subtotal: number;
  items: any[];
  created_at: string;
  delivery_address: string | null;
  customer_id: string;
  merchant_id: string;
  courier_id: string | null;
  notes: string | null;
}

const MerchantOrdersPage = () => {
  const { user, profile, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("merchant-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => fetchOrders())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("merchant_id", user.id)
      .order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoadingOrders(false);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    const updates: any = { status: newStatus };
    if (newStatus === "accepted") updates.accepted_at = new Date().toISOString();
    if (newStatus === "cancelled") updates.cancelled_at = new Date().toISOString();

    const { error } = await supabase.from("orders").update(updates).eq("id", orderId);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(newStatus === "accepted" ? "تم قبول الطلب" : newStatus === "preparing" ? "جاري التحضير" : newStatus === "ready" ? "جاهز للتوصيل" : "تم التحديث");
      fetchOrders();
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const statusActions = (order: Order) => {
    switch (order.status) {
      case "pending":
        return (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => updateStatus(order.id, "accepted")} className="bg-gradient-teal text-primary-foreground">قبول</Button>
            <Button size="sm" variant="destructive" onClick={() => updateStatus(order.id, "cancelled")}>رفض</Button>
          </div>
        );
      case "accepted":
        return <Button size="sm" onClick={() => updateStatus(order.id, "preparing")} className="bg-accent text-accent-foreground">بدء التحضير</Button>;
      case "preparing":
        return <Button size="sm" onClick={() => updateStatus(order.id, "ready")} className="bg-gradient-gold text-accent-foreground">جاهز للتوصيل</Button>;
      default:
        return null;
    }
  };

  const statusLabel: Record<string, string> = {
    pending: "جديد",
    accepted: "مقبول",
    preparing: "جاري التحضير",
    ready: "جاهز",
    picked_up: "في الطريق",
    delivered: "تم التوصيل",
    cancelled: "ملغي",
  };

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">طلبات المتجر</h1>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-4 max-w-2xl">
        {loadingOrders ? (
          <div className="flex items-center justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <Package className="w-16 h-16 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-bold text-foreground">لا يوجد طلبات</h2>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-foreground">#{order.order_number}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString("ar-EG", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-muted text-xs font-bold text-foreground">
                  {statusLabel[order.status] || order.status}
                </span>
              </div>

              {(order.items as any[])?.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{item.name} × {item.qty}</span>
                  <span className="text-foreground font-medium">{item.price * item.qty} ج.م</span>
                </div>
              ))}

              {order.delivery_address && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  {order.delivery_address}
                </div>
              )}

              {order.notes && (
                <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">ملاحظات: {order.notes}</p>
              )}

              <div className="border-t border-border pt-2 flex items-center justify-between">
                <span className="text-lg font-bold text-foreground">{order.total} ج.م</span>
                {statusActions(order)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MerchantOrdersPage;
