import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { ChevronRight, ChevronLeft, Megaphone } from "lucide-react";

const FeaturedAds = () => {
  const { t } = useLanguage();
  const [ads, setAds] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchAds = async () => {
      const { data } = await (supabase.from("featured_ads") as any).select("*").eq("is_active", true).order("created_at", { ascending: false });
      setAds(data || []);
    };
    fetchAds();
  }, []);

  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(() => { setCurrentIndex(prev => (prev + 1) % ads.length); }, 5000);
    return () => clearInterval(timer);
  }, [ads.length]);

  if (ads.length === 0) return null;
  const ad = ads[currentIndex];

  return (
    <div className="container py-4">
      <a href={ad.link_url || "#"} target={ad.link_url ? "_blank" : undefined} rel="noopener noreferrer"
        className="block relative overflow-hidden rounded-2xl border border-border bg-gradient-to-l from-primary/10 to-accent/10 hover:shadow-card transition-shadow">
        <div className="flex items-center gap-4 p-4">
          {ad.image_url ? (
            <img src={ad.image_url} alt={ad.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Megaphone className="w-8 h-8 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="px-2 py-0.5 rounded-full bg-accent/20 text-accent text-[10px] font-bold">{t.home.featuredAd}</span>
            </div>
            <h3 className="font-bold text-foreground text-lg truncate">{ad.title}</h3>
          </div>
          {ads.length > 1 && (
            <div className="flex gap-1">
              <button onClick={(e) => { e.preventDefault(); setCurrentIndex(prev => prev === 0 ? ads.length - 1 : prev - 1); }} className="w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center">
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <button onClick={(e) => { e.preventDefault(); setCurrentIndex(prev => (prev + 1) % ads.length); }} className="w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          )}
        </div>
        {ads.length > 1 && (
          <div className="flex justify-center gap-1 pb-2">
            {ads.map((_, i) => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentIndex ? "bg-primary" : "bg-border"}`} />
            ))}
          </div>
        )}
      </a>
    </div>
  );
};

export default FeaturedAds;
