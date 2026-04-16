import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { ArrowLeft, Store, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

interface MerchantStore {
  user_id: string;
  store_name: string | null;
  logo_url: string | null;
  category: string | null;
  address: string | null;
}

const FeaturedStores = () => {
  const { t } = useLanguage();
  const [stores, setStores] = useState<MerchantStore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("merchant_profiles").select("user_id, store_name, logo_url, category, address").order("created_at", { ascending: false }).limit(4);
      setStores((data as MerchantStore[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <section className="py-8 md:py-12 bg-secondary/50">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">{t.home.featuredStores}</h2>
          <Link to="/marketplace" className="flex items-center gap-1 text-sm font-medium text-primary hover:text-teal-light transition-colors">
            {t.viewAll}
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : stores.length === 0 ? (
          <div className="text-center py-12">
            <Store className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{t.home.noStoresYet}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {stores.map((store, i) => (
              <Link key={store.user_id} to={`/store/${store.user_id}`}>
                <div className="group relative rounded-2xl bg-card border border-border overflow-hidden hover:shadow-card hover:border-primary/20 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="relative h-36 bg-gradient-teal/10 flex items-center justify-center overflow-hidden">
                    {store.logo_url ? <img src={store.logo_url} alt="" className="w-full h-full object-cover" /> : <Store className="w-12 h-12 text-muted-foreground/20" />}
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{store.store_name || t.store}</h3>
                    {store.category && <p className="text-xs text-muted-foreground">{store.category}</p>}
                    {store.address && <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" />{store.address}</p>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedStores;
