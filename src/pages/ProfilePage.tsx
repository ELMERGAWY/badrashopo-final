import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Phone, MapPin, LogOut, Shield, Wallet, ShoppingBag, Package, Truck, Stethoscope, Wrench } from "lucide-react";
import { useNavigate, Navigate, Link } from "react-router-dom";

const zones = [
  { id: "badrashin", name: "البدرشين", nameEn: "Badrashin" },
  { id: "hawamdia", name: "الحوامدية", nameEn: "Hawamdia" },
];

const ProfilePage = () => {
  const { user, profile, isAdmin, signOut, refreshProfile, loading } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [zone, setZone] = useState(profile?.zone || "badrashin");
  const [saving, setSaving] = useState(false);

  useState(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
      setZone(profile.zone || "badrashin");
    }
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" />;

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").update({ full_name: fullName, phone, zone }).eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success(t.profile.saved);
    } catch (error: any) { toast.error(error.message); } finally { setSaving(false); }
  };

  const handleSignOut = async () => { await signOut(); navigate("/"); };
  const accountType = profile?.account_type;

  const quickLinks = [
    { to: "/wallet", icon: Wallet, label: t.profile.wallet, color: "text-accent" },
    { to: "/orders", icon: ShoppingBag, label: t.profile.myOrders, color: "text-primary" },
    ...(accountType === "merchant" ? [
      { to: "/merchant/orders", icon: Package, label: t.profile.storeOrders, color: "text-primary" },
      { to: "/merchant/products", icon: Package, label: "منتجاتي", color: "text-accent" },
    ] : []),
    ...(accountType === "courier" ? [{ to: "/courier", icon: Truck, label: t.profile.courierDashboard, color: "text-primary" }] : []),
    ...((accountType === "doctor" || accountType === "lab") ? [{ to: "/clinic-dashboard", icon: Stethoscope, label: t.profile.clinicDashboard, color: "text-primary" }] : []),
    ...(accountType === "craftsman" ? [{ to: "/craftsman-dashboard", icon: Wrench, label: (t.profile as any).craftsmanDashboard || "لوحة الصنايعي", color: "text-primary" }] : []),
  ];

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-gradient-teal py-12">
        <div className="container text-center">
          <div className="w-20 h-20 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-primary-foreground">{profile?.full_name || t.profile.theUser}</h1>
          <p className="text-sm text-primary-foreground/70">{user.email}</p>
          {isAdmin && (
            <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold">
              <Shield className="w-3 h-3" /> {t.profile.systemAdmin}
            </span>
          )}
        </div>
      </div>
      <div className="container py-6 space-y-4 max-w-lg">
        <div className="grid grid-cols-2 gap-3">
          {quickLinks.map((link) => (
            <Link key={link.to} to={link.to} className="bg-card rounded-2xl border border-border p-4 flex items-center gap-3 hover:shadow-card transition-shadow">
              <link.icon className={`w-6 h-6 ${link.color}`} />
              <span className="font-semibold text-foreground text-sm">{link.label}</span>
            </Link>
          ))}
        </div>
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h2 className="font-bold text-foreground text-lg">{t.profile.personalData}</h2>
          <div className="space-y-2">
            <Label>{t.profile.fullName}</Label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="pr-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t.profile.phoneNumber}</Label>
            <div className="relative">
              <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="pr-10" dir="ltr" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t.profile.zone}</Label>
            <div className="relative">
              <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select value={zone} onChange={(e) => setZone(e.target.value)} className="w-full h-10 pr-10 pl-4 rounded-md border border-input bg-background text-foreground text-sm">
                {zones.map((z) => (<option key={z.id} value={z.id}>{lang === "ar" ? z.name : z.nameEn}</option>))}
              </select>
            </div>
          </div>
          <Button onClick={handleSave} className="w-full h-11 rounded-xl bg-gradient-teal text-primary-foreground font-semibold" disabled={saving}>
            {saving ? t.profile.saving : t.profile.saveChanges}
          </Button>
        </div>
        {isAdmin && (
          <Button onClick={() => navigate("/admin")} variant="outline" className="w-full h-11 rounded-xl border-primary text-primary font-semibold">
            <Shield className="w-4 h-4 ml-2" /> {t.profile.adminDashboard}
          </Button>
        )}
        <Button onClick={handleSignOut} variant="outline" className="w-full h-11 rounded-xl border-destructive text-destructive font-semibold">
          <LogOut className="w-4 h-4 ml-2" /> {t.profile.signOut}
        </Button>
      </div>
    </div>
  );
};

export default ProfilePage;
