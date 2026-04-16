import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/hooks/useLanguage";
import { ArrowLeft, ShoppingCart, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface ProductWithStore {
  id: string;
  name: string;
  price: number;
  original_price: number | null;
  image_url: string | null;
  merchant_id: string;
  category: string | null;
}

const TrendingProducts = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState<ProductWithStore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("products")
        .select("id, name, price, original_price, image_url, merchant_id, category")
        .eq("is_available", true)
        .eq("approval_status", "approved")
        .order("created_at", { ascending: false })
        .limit(6);
      setProducts((data as ProductWithStore[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading || products.length === 0) return null;

  return (
    <section className="py-8 md:py-12">
      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">{t.home.trending}</h2>
          <Link to="/marketplace" className="flex items-center gap-1 text-sm font-medium text-primary hover:text-teal-light transition-colors">
            {t.viewAll}
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.map((product, i) => (
            <Link key={product.id} to={`/store/${product.merchant_id}`}>
              <div className="group rounded-2xl bg-card border border-border p-3 hover:shadow-card hover:border-primary/20 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="relative h-28 rounded-xl bg-muted flex items-center justify-center mb-3 overflow-hidden">
                  {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /> : <Package className="w-8 h-8 text-muted-foreground/30" />}
                  {product.original_price && (
                    <span className="absolute top-1.5 left-1.5 bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">{t.discount}</span>
                  )}
                </div>
                <h4 className="text-sm font-semibold text-foreground line-clamp-2 mb-1 leading-snug">{product.name}</h4>
                {product.category && <p className="text-[10px] text-muted-foreground mb-2">{product.category}</p>}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-base font-bold text-primary">{product.price} {t.currency}</span>
                    {product.original_price && <span className="block text-[10px] text-muted-foreground line-through">{product.original_price} {t.currency}</span>}
                  </div>
                  <Button size="icon" className="w-8 h-8 rounded-full bg-primary text-primary-foreground hover:bg-teal-light">
                    <ShoppingCart className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingProducts;
