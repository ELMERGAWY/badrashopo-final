import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Navigate } from "react-router-dom";
import { Wallet, Upload, Clock, CheckCircle, XCircle, ArrowLeft } from "lucide-react";

interface TopupRequest {
  id: string;
  amount: number;
  payment_method: string;
  receipt_url: string | null;
  status: string;
  created_at: string;
}

const WalletPage = () => {
  const { user, profile, loading } = useAuth();
  const [walletBalance, setWalletBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("vodafone_cash");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [requests, setRequests] = useState<TopupRequest[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [walletRes, requestsRes] = await Promise.all([
        supabase.from("wallets").select("balance").eq("user_id", user.id).single(),
        supabase.from("topup_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      setWalletBalance(walletRes.data?.balance || 0);
      setRequests((requestsRes.data as TopupRequest[]) || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    const amountNum = parseInt(amount);
    if (!amountNum || amountNum < 100) {
      toast.error("الحد الأدنى للشحن 100 جنيه");
      return;
    }
    if (!receiptFile) {
      toast.error("يرجى رفع صورة إيصال التحويل");
      return;
    }

    setUploading(true);
    try {
      // Upload receipt
      const fileExt = receiptFile.name.split(".").pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(filePath, receiptFile);
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("receipts").getPublicUrl(filePath);

      // Create topup request
      const { error } = await supabase.from("topup_requests").insert({
        user_id: user.id,
        amount: amountNum,
        payment_method: paymentMethod,
        receipt_url: urlData.publicUrl,
      });
      if (error) throw error;

      toast.success("تم إرسال طلب الشحن! سيتم المراجعة خلال 24 ساعة.");
      setAmount("");
      setReceiptFile(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" />;

  const statusBadge = (status: string) => {
    if (status === "approved") return <span className="flex items-center gap-1 text-xs font-bold text-success"><CheckCircle className="w-3 h-3" /> تمت الموافقة</span>;
    if (status === "rejected") return <span className="flex items-center gap-1 text-xs font-bold text-destructive"><XCircle className="w-3 h-3" /> مرفوض</span>;
    return <span className="flex items-center gap-1 text-xs font-bold text-accent"><Clock className="w-3 h-3" /> قيد المراجعة</span>;
  };

  const accountType = (profile as any)?.account_type;
  const minAmount = accountType === "merchant" ? 500 : accountType === "courier" ? 100 : 100;

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-gradient-teal py-10">
        <div className="container text-center">
          <Wallet className="w-10 h-10 text-primary-foreground mx-auto mb-3" />
          <p className="text-sm text-primary-foreground/70">رصيدك الحالي</p>
          <p className="text-4xl font-black text-primary-foreground">{loadingData ? "..." : walletBalance}</p>
          <p className="text-sm text-primary-foreground/70">نقطة (1 نقطة = 1 جنيه)</p>
        </div>
      </div>

      <div className="container py-6 space-y-6 max-w-lg">
        {/* Top-up Form */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h2 className="font-bold text-foreground text-lg">شحن المحفظة</h2>
          <p className="text-xs text-muted-foreground">
            حوّل المبلغ على فودافون كاش أو إنستاباي ثم ارفع صورة الإيصال. الحد الأدنى: {minAmount} جنيه
          </p>

          <div className="space-y-2">
            <Label>المبلغ (جنيه)</Label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`${minAmount}`}
              min={minAmount}
              dir="ltr"
            />
          </div>

          <div className="space-y-2">
            <Label>طريقة الدفع</Label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "vodafone_cash", label: "📱 فودافون كاش" },
                { id: "instapay", label: "🏦 إنستاباي" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    paymentMethod === m.id
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>صورة إيصال التحويل</Label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 transition-colors bg-muted/30">
              {receiptFile ? (
                <div className="text-center">
                  <CheckCircle className="w-6 h-6 text-success mx-auto mb-1" />
                  <p className="text-xs text-foreground font-medium">{receiptFile.name}</p>
                  <p className="text-[10px] text-muted-foreground">اضغط لتغيير الصورة</p>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">اضغط لرفع صورة الإيصال</p>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={uploading}
            className="w-full h-11 rounded-xl bg-gradient-gold text-accent-foreground font-bold"
          >
            {uploading ? "جاري الرفع..." : "إرسال طلب الشحن"}
          </Button>
        </div>

        {/* History */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h2 className="font-bold text-foreground text-lg">سجل طلبات الشحن</h2>
          {loadingData ? (
            <p className="text-sm text-muted-foreground text-center py-4">جاري التحميل...</p>
          ) : requests.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">لا يوجد طلبات شحن</p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                  <div>
                    <p className="font-bold text-foreground text-sm">{r.amount} جنيه</p>
                    <p className="text-[10px] text-muted-foreground">
                      {r.payment_method === "vodafone_cash" ? "فودافون كاش" : "إنستاباي"} • {new Date(r.created_at).toLocaleDateString("ar-EG")}
                    </p>
                  </div>
                  {statusBadge(r.status)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletPage;
