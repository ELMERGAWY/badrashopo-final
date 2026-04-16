import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";

const CategoriesSection = () => {
  const { t } = useLanguage();
  const [counts, setCounts] = useState<Record<string, number>>({});

  const defaultCategories = [
    { id: "grocery", name: t.home.grocery, icon: "🛒" },
    { id: "restaurant", name: t.home.restaurant, icon: "🍔" },
    { id: "pharmacy", name: t.home.pharmacy, icon: "💊" },
    { id: "electronics", name: t.home.electronics, icon: "📱" },
    { id: "clothing", name: t.home.clothing, icon: "👕" },
    { id: "bakery", name: t.home.bakery, icon: "🍞" },
    { id: "butcher", name: t.home.butcher, icon: "🥩" },
    { id: "vegetables", name: t.home.vegetables, icon: "🥬" },
    { id: "hardware", name: (t.home as any).hardware || "حدايد وبويات", icon: "🔧" },
    { id: "plumbing", name: (t.home as any).plumbing || "أدوات سباكة", icon: "🚿" },
    { id: "decor", name: (t.home as any).decor || "ديكور", icon: "🪑" },
    { id: "electrical", name: (t.home as any).electrical || "أدوات كهربائية", icon: "💡" },
    { id: "paint", name: (t.home as any).paint || "بويات ودهانات", icon: "🎨" },
  ];

  useEffect(() => {
    const fetchCounts = async () => {
      const { data } = await supabase.from("merchant_profiles").select("category");
      if (data) {
        const map: Record<string, number> = {};
        data.forEach((m) => { if (m.category) map[m.category] = (map[m.category] || 0) + 1; });
        setCounts(map);
      }
    };
    fetchCounts();
  }, []);

  return (
    <section className="py-8 md:py-12">
      <div className="container">
        <h2 className="text-2xl font-bold text-foreground mb-6">{t.home.browseByCategory}</h2>
        <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
          {defaultCategories.map((cat, i) => (
            <button key={cat.id} className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-teal transition-all duration-300 group" style={{ animationDelay: `${i * 60}ms` }}>
              <span className="text-3xl group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-xs font-semibold text-foreground">{cat.name}</span>
              <span className="text-[10px] text-muted-foreground">{counts[cat.id] || 0} {t.store}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
