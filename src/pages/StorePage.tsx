import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Store, Plus, MapPin, Star, Package, Send } from "lucide-react";
import { useCart } from "@/context/cart";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  original_price: number | null;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
}

interface MerchantProfile {
  user_id: string;
  store_name: string | null;
  store_description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  store_front_url: string | null;
  address: string | null;
  category: string | null;
}

interface Review {
  id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  user_name?: string;
}

const StorePage = () => {
  const { merchantId } = useParams<{ merchantId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const cart = useCart();
  const [merchant, setMerchant] = useState<MerchantProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (merchantId) fetchStore();
  }, [merchantId]);

  const fetchStore = async () => {
    setLoading(true);
    const [merchantRes, productsRes, reviewsRes] = await Promise.all([
      supabase.from("merchant_profiles").select("user_id, store_name, store_description, logo_url, cover_url, store_front_url, address, category").eq("user_id", merchantId!).single(),
      supabase.from("products").select("*").eq("merchant_id", merchantId!).eq("is_available", true).eq("approval_status", "approved").order("created_at", { ascending: false }),
      supabase.from("reviews").select("*").eq("target_type", "store").eq("target_id", merchantId!).order("created_at", { ascending: false }),
    ]);
    setMerchant(merchantRes.data as MerchantProfile | null);
    setProducts((productsRes.data as Product[]) || []);
    const revs = (reviewsRes.data as Review[]) || [];
    setReviews(revs);
    if (revs.length > 0) {
      setAvgRating(revs.reduce((s, r) => s + r.rating, 0) / revs.length);
    }
    setLoading(false);
  };

  const addToCart = (product: Product) => {
    if (!merchantId) return;
    cart.addItem(merchantId, { id: product.id, name: product.name, price: product.price, image_url: product.image_url });
  };

  const submitReview = async () => {
    if (!user) { navigate("/auth"); return; }
    if (!merchantId) return;
    setSubmittingReview(true);
    const { error } = await supabase.from("reviews").insert({
      user_id: user.id,
      target_type: "store",
      target_id: merchantId,
      rating: newRating,
      comment: newComment.trim() || null,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("تم إضافة تقييمك");
      setNewComment("");
      setNewRating(5);
      fetchStore();
    }
    setSubmittingReview(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  if (!merchant) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <Store className="w-16 h-16 text-muted-foreground mx-auto" />
        <h2 className="text-xl font-bold text-foreground">المتجر غير موجود</h2>
        <Button onClick={() => navigate("/marketplace")} variant="outline">العودة للسوق</Button>
      </div>
    </div>
  );

  return (
    <div className="pb-20 lg:pb-8">
      {/* Store Header */}
      <div className="bg-gradient-teal relative h-48 flex items-end">
        {(merchant.cover_url || merchant.store_front_url) && <img src={merchant.cover_url || merchant.store_front_url!} alt="" className="absolute inset-0 w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="relative container pb-6 flex items-end gap-4">
          <div className="w-20 h-20 rounded-2xl bg-card border-4 border-card flex items-center justify-center shadow-card overflow-hidden shrink-0">
            {merchant.logo_url ? <img src={merchant.logo_url} alt="" className="w-full h-full object-cover" /> : <Store className="w-8 h-8 text-muted-foreground" />}
          </div>
          <div>
            <h1 className="text-2xl font-black text-primary-foreground">{merchant.store_name || "متجر"}</h1>
            <div className="flex items-center gap-3">
              {merchant.address && <p className="flex items-center gap-1 text-sm text-primary-foreground/70"><MapPin className="w-3 h-3" />{merchant.address}</p>}
              {reviews.length > 0 && (
                <span className="flex items-center gap-1 text-sm text-primary-foreground/70">
                  <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                  {avgRating.toFixed(1)} ({reviews.length})
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {merchant.store_description && (
        <div className="container py-4"><p className="text-sm text-muted-foreground">{merchant.store_description}</p></div>
      )}

      {/* Products Grid */}
      <div className="container py-4">
        <h2 className="text-lg font-bold text-foreground mb-4">المنتجات ({products.length})</h2>
        {products.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">لا يوجد منتجات حالياً</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <div key={product.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-card transition-shadow">
                <div className="h-32 bg-muted flex items-center justify-center">
                  {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /> : <Package className="w-8 h-8 text-muted-foreground/30" />}
                </div>
                <div className="p-3 space-y-2">
                  <h3 className="font-bold text-foreground text-sm line-clamp-2">{product.name}</h3>
                  {product.description && <p className="text-xs text-muted-foreground line-clamp-1">{product.description}</p>}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-primary font-bold">{product.price} ج.م</span>
                      {product.original_price && <span className="text-xs text-muted-foreground line-through mr-1">{product.original_price}</span>}
                    </div>
                    <Button size="sm" className="h-8 w-8 p-0 rounded-xl bg-primary text-primary-foreground" onClick={() => addToCart(product)}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <div className="container py-6 border-t border-border">
        <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-accent" /> التقييمات ({reviews.length})
        </h2>

        {/* Add Review */}
        {user && (
          <div className="bg-card rounded-2xl border border-border p-4 mb-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">تقييمك:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setNewRating(s)}>
                    <Star className={`w-5 h-5 ${s <= newRating ? "text-accent fill-accent" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                placeholder="اكتب تعليقك..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                className="flex-1 h-10 px-4 rounded-xl border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button onClick={submitReview} disabled={submittingReview} size="sm" className="bg-primary text-primary-foreground">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">لا توجد تقييمات بعد — كن أول من يقيّم!</p>
        ) : (
          <div className="space-y-3">
            {reviews.map(r => (
              <div key={r.id} className="bg-card rounded-xl border border-border p-3">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? "text-accent fill-accent" : "text-muted-foreground/30"}`} />
                    ))}
                  </div>
                  <span className="text-[10px] text-muted-foreground">{new Date(r.created_at).toLocaleDateString("ar-EG")}</span>
                </div>
                {r.comment && <p className="text-sm text-foreground">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default StorePage;
