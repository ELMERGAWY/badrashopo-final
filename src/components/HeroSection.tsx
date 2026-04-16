import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { Search } from "lucide-react";
import heroImage from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState({ stores: 0, users: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [storesRes, usersRes] = await Promise.all([
        supabase.from("merchant_profiles").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
      ]);
      setStats({ stores: storesRes.count || 0, users: usersRes.count || 0 });
    };
    fetchStats();
  }, []);

  return (
    <section className="relative min-h-[420px] md:min-h-[500px] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={heroImage} alt={t.appName} className="w-full h-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-gradient-hero" />
      </div>
      <div className="relative container py-16 md:py-24">
        <div className="max-w-2xl space-y-6 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse-gold" />
            <span className="text-sm font-semibold text-gold-light">{t.landing.availableNow}</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight text-primary-foreground">
            {t.landing.everythingYouNeed}<br />
            <span className="text-gradient-gold">{t.landing.fromYourArea}</span>
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-lg leading-relaxed">
            {t.landing.orderFromNearby}
          </p>
          <div className="relative max-w-lg">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input type="text" placeholder={t.landing.searchPlaceholder}
              className="w-full h-14 pr-12 pl-4 rounded-2xl bg-card text-foreground text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent shadow-card" />
          </div>
          <div className="flex items-center gap-6 pt-2">
            {[
              { value: stats.stores > 0 ? `+${stats.stores}` : "+0", label: t.store },
              { value: stats.users > 0 ? `+${stats.users}` : "+0", label: t.landing.user },
              { value: `20 ${t.landing.min}`, label: t.landing.avgDelivery },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold text-primary-foreground">{stat.value}</div>
                <div className="text-xs text-primary-foreground/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
