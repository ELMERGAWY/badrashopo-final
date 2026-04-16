import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Mail, Lock, User, Eye, EyeOff, Store, Truck, ShoppingBag, Stethoscope, FlaskConical, CreditCard, Phone, Wrench } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";

type AccountType = "customer" | "merchant" | "courier" | "doctor" | "lab" | "craftsman";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("customer");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"type" | "form">("type");
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t } = useLanguage();

  const accountTypes: { type: AccountType; label: string; desc: string; icon: React.ReactNode }[] = [
    { type: "customer", label: t.auth.accountTypes.customer.label, desc: t.auth.accountTypes.customer.desc, icon: <ShoppingBag className="w-6 h-6" /> },
    { type: "merchant", label: t.auth.accountTypes.merchant.label, desc: t.auth.accountTypes.merchant.desc, icon: <Store className="w-6 h-6" /> },
    { type: "courier", label: t.auth.accountTypes.courier.label, desc: t.auth.accountTypes.courier.desc, icon: <Truck className="w-6 h-6" /> },
    { type: "doctor", label: t.auth.accountTypes.doctor.label, desc: t.auth.accountTypes.doctor.desc, icon: <Stethoscope className="w-6 h-6" /> },
    { type: "lab", label: t.auth.accountTypes.lab.label, desc: t.auth.accountTypes.lab.desc, icon: <FlaskConical className="w-6 h-6" /> },
    { type: "craftsman", label: (t.auth.accountTypes as any).craftsman?.label || "صنايعي", desc: (t.auth.accountTypes as any).craftsman?.desc || "سجّل كمقدم خدمة صيانة وتجديد", icon: <Wrench className="w-6 h-6" /> },
  ];

  useEffect(() => {
    if (user && profile) {
      // Block merchants/couriers/doctors/labs until approved
      const needsApproval = ["merchant", "courier", "doctor", "lab", "craftsman"].includes(profile.account_type);
      if (needsApproval && profile.approval_status !== "approved") {
        // Let them through to see a "pending" message but don't redirect to home
        if (!profile.onboarding_completed) {
          navigate("/onboarding");
        }
        // Stay on auth or show pending message
        return;
      }
      if (!profile.onboarding_completed) {
        navigate("/onboarding");
      } else {
        navigate("/home");
      }
    }
  }, [user, profile]);

  const validateForm = (): boolean => {
    if (!isLogin) {
      if (phone && phone.replace(/\D/g, "").length < 11) {
        toast.error(t.auth.phoneMin || "رقم الهاتف يجب أن يكون 11 رقم على الأقل");
        return false;
      }
      if (password.length < 6) {
        toast.error(t.auth.passwordMin);
        return false;
      }
      if (!fullName.trim()) {
        toast.error(t.auth.nameRequired || "الاسم مطلوب");
        return false;
      }
      if (!nationalId.trim()) {
        toast.error(t.auth.nationalIdRequired || "الرقم القومي مطلوب");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success(t.auth.loginSuccess);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, account_type: accountType, national_id: nationalId },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        
        // Check if email confirmation is needed
        if (data.user && !data.session) {
          toast.success(t.auth.confirmEmail || "تم إرسال رسالة تأكيد على بريدك الإلكتروني. يرجى تأكيد البريد أولاً.");
        } else {
          toast.success(t.auth.registerSuccess);
        }

        // Update phone if provided
        if (data.user && phone) {
          await supabase.from("profiles").update({ phone }).eq("user_id", data.user.id);
        }
      }
    } catch (error: any) {
      toast.error(error.message || t.auth.error);
    } finally {
      setLoading(false);
    }
  };

  // Show pending approval message for logged-in merchants/couriers
  const needsApproval = user && profile && ["merchant", "courier", "doctor", "lab", "craftsman"].includes(profile.account_type) && profile.approval_status !== "approved";
  
  if (needsApproval) {
    const statusMsg = profile!.approval_status === "rejected" 
      ? (t.auth.accountRejected || "تم رفض حسابك. تواصل مع الإدارة.")
      : (t.auth.accountPending || "حسابك قيد المراجعة. سيتم إخطارك عند الموافقة.");
    
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
            <Shield className="w-10 h-10 text-accent" />
          </div>
          <h2 className="text-xl font-bold text-foreground">{t.auth.pendingTitle || "في انتظار الموافقة"}</h2>
          <p className="text-muted-foreground">{statusMsg}</p>
          <Button variant="outline" onClick={async () => { await supabase.auth.signOut(); navigate("/auth"); }}>
            {t.auth.logout || "تسجيل خروج"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-end">
          <LanguageSwitcher />
        </div>
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-teal flex items-center justify-center mx-auto">
            <span className="text-primary-foreground font-bold text-2xl">م</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{t.appName}</h1>
          <p className="text-muted-foreground text-sm">
            {isLogin ? t.auth.loginSubtitle : step === "type" ? t.auth.chooseType : t.auth.completeData}
          </p>
        </div>

        {!isLogin && step === "type" && (
          <div className="space-y-3">
            {accountTypes.map((at) => (
              <button
                key={at.type}
                onClick={() => { setAccountType(at.type); setStep("form"); }}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-right ${
                  accountType === at.type ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  {at.icon}
                </div>
                <div>
                  <p className="font-bold text-foreground">{at.label}</p>
                  <p className="text-sm text-muted-foreground">{at.desc}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {(isLogin || step === "form") && (
          <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-2xl border border-border shadow-card">
            {!isLogin && (
              <>
                <button
                  type="button"
                  onClick={() => setStep("type")}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors"
                >
                  {accountTypes.find(a => a.type === accountType)?.icon}
                  {accountTypes.find(a => a.type === accountType)?.label}
                  <span className="text-muted-foreground">— {t.auth.change}</span>
                </button>

                <div className="space-y-2">
                  <Label htmlFor="name">{t.auth.fullName}</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="محمد أحمد" className="pr-10" required />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{t.auth.phone || "رقم الهاتف"}</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" className="pr-10" dir="ltr" minLength={11} />
                  </div>
                  <p className="text-xs text-muted-foreground">{t.auth.phoneHint || "يجب أن يكون 11 رقم على الأقل"}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nationalId">{t.auth.nationalId}</Label>
                  <div className="relative">
                    <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="nationalId" value={nationalId} onChange={(e) => setNationalId(e.target.value)} placeholder="29xxxxxxxxxx" className="pr-10" dir="ltr" required />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t.auth.email}</Label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@email.com" className="pr-10" dir="ltr" required />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t.auth.password}</Label>
                {isLogin && (
                  <Link to="/forgot-password" className="text-xs text-primary hover:underline">{t.auth.forgotPassword}</Link>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="pr-10 pl-10" dir="ltr" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isLogin && ["merchant", "courier", "doctor", "lab", "craftsman"].includes(accountType) && (
              <div className="bg-accent/5 border border-accent/20 rounded-xl p-3 text-xs text-muted-foreground">
                ⚠️ {t.auth.approvalNote || "سيتم مراجعة حسابك من قبل الإدارة قبل التفعيل. ستصلك رسالة تأكيد على بريدك الإلكتروني أولاً."}
              </div>
            )}

            <Button type="submit" className="w-full h-12 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={loading}>
              {loading ? t.loading : isLogin ? t.auth.login : t.auth.register}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-muted-foreground">
          {isLogin ? t.auth.noAccount : t.auth.hasAccount}{" "}
          <button onClick={() => { isLogin ? (() => { setIsLogin(false); setStep("type"); })() : setIsLogin(true); }} className="text-primary font-semibold hover:underline">
            {isLogin ? t.auth.registerNow : t.auth.loginNow}
          </button>
        </p>
      </div>
    </div>
  );
};

// Need Shield icon for pending state
import { Shield } from "lucide-react";

export default AuthPage;
