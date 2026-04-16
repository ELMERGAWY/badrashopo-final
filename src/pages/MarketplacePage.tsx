import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Search, Store, MapPin } from "lucide-react";

const defaultCategories = [
  { id: "grocery", name: "بقالة", icon: "🛒" },
  { id: "restaurant", name: "مطاعم", icon: "🍔" },
  { id: "pharmacy", name: "صيدليات", icon: "💊" },
  { id: "electronics", name: "إلكترونيات", icon: "📱" },
  { id: "clothing", name: "ملابس", icon: "👕" },
  { id: "bakery", name: "مخابز", icon: "🍞" },
  { id: "butcher", name: "جزارة", icon: "🥩" },
  { id: "vegetables", name: "خضار وفاكهة", icon: "🥬" },
];

interface MerchantStore {
  user_id: string;
  store_name: string | null;
  store_description: string | null;
  logo_url: string | null;
  category: string | null;
  address: string | null;
}

const MarketplacePage = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [stores, setStores] = useState<MerchantStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchStores(); }, []);

  const fetchStores = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("merchant_profiles")
      .select("user_id, store_name, store_description, logo_url, category, address")
      .order("created_at", { ascending: false });
    setStores((data as MerchantStore[]) || []);
    setLoading(false);
  };

  const filtered = stores.filter(s => {
    if (activeCategory && s.category !== activeCategory) return false;
    if (search && !s.store_name?.includes(search)) return false;
    return true;
  });

  return (
    <div className="pb-20 lg:pb-8">
      <div className="bg-card border-b border-border py-6">
        <div className="container space-y-4">
          <h1 className="text-3xl font-bold text-foreground">السوق</h1>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="ابحث عن متجر..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-11 pr-10 pl-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-border bg-card">
        <div className="container py-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveCategory(null)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${!activeCategory ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}
            >
              الكل
            </button>
            {defaultCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.name)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === cat.name ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted"}`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-6">
        {loading ? (
          <div className="flex items-center justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">{filtered.length} متجر</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((store) => (
                <Link key={store.user_id} to={`/store/${store.user_id}`}>
                  <div className="group relative rounded-2xl bg-card border border-border overflow-hidden hover:shadow-card hover:border-primary/20 transition-all duration-300">
                    <div className="relative h-36 bg-gradient-teal/10 flex items-center justify-center overflow-hidden">
                      {store.logo_url ? <img src={store.logo_url} alt="" className="w-full h-full object-cover" /> : <Store className="w-12 h-12 text-muted-foreground/20" />}
                    </div>
                    <div className="p-4 space-y-2">
                      <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{store.store_name || "متجر"}</h3>
                      {store.category && <p className="text-xs text-muted-foreground">{store.category}</p>}
                      {store.address && <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" />{store.address}</p>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-16">
                <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">لا توجد متاجر حالياً — كن أول تاجر!</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MarketplacePage;
