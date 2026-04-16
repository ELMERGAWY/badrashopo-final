import { useState, useEffect } from "react";
import { Search, Store, ShoppingBag, Building2, Car, Stethoscope } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

type TabType = "all" | "stores" | "products" | "real_estate" | "vehicles" | "clinics";

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabType>("all");
  const [results, setResults] = useState<any>({ stores: [], products: [], real_estate: [], vehicles: [], clinics: [] });
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: "all" as TabType, label: "الكل", icon: Search },
    { id: "stores" as TabType, label: "متاجر", icon: Store },
    { id: "products" as TabType, label: "منتجات", icon: ShoppingBag },
    { id: "real_estate" as TabType, label: "عقارات", icon: Building2 },
    { id: "vehicles" as TabType, label: "سيارات", icon: Car },
    { id: "clinics" as TabType, label: "عيادات", icon: Stethoscope },
  ];

  useEffect(() => {
    if (query.length < 2) {
      setResults({ stores: [], products: [], real_estate: [], vehicles: [], clinics: [] });
      return;
    }
    const timer = setTimeout(() => searchAll(), 400);
    return () => clearTimeout(timer);
  }, [query, tab]);

  const searchAll = async () => {
    setLoading(true);
    const q = `%${query}%`;
    const shouldSearch = (t: TabType) => tab === "all" || tab === t;

    const [stores, products, realEstate, vehicles, clinics] = await Promise.all([
      shouldSearch("stores")
        ? supabase.from("merchant_profiles").select("*").or(`store_name.ilike.${q},category.ilike.${q}`).limit(10)
        : Promise.resolve({ data: [] }),
      shouldSearch("products")
        ? supabase
            .from("products")
            .select("*")
            .or(`name.ilike.${q},category.ilike.${q},description.ilike.${q}`)
            .eq("is_available", true)
            .eq("approval_status", "approved")
            .limit(10)
        : Promise.resolve({ data: [] }),
      shouldSearch("real_estate")
        ? supabase.from("real_estate_listings").select("*").or(`title.ilike.${q},location.ilike.${q},description.ilike.${q}`).eq("status", "active").limit(10)
        : Promise.resolve({ data: [] }),
      shouldSearch("vehicles")
        ? supabase.from("vehicles").select("*").or(`title.ilike.${q},brand.ilike.${q},model.ilike.${q}`).eq("status", "active").limit(10)
        : Promise.resolve({ data: [] }),
      shouldSearch("clinics")
        ? supabase.from("clinics").select("*").or(`name.ilike.${q},specialty.ilike.${q},address.ilike.${q}`).eq("status", "active").limit(10)
        : Promise.resolve({ data: [] }),
    ]);

    setResults({
      stores: stores.data || [],
      products: products.data || [],
      real_estate: realEstate.data || [],
      vehicles: vehicles.data || [],
      clinics: clinics.data || [],
    });
    setLoading(false);
  };

  const totalResults = Object.values(results).flat().length;

  return (
    <div className="container py-6 space-y-6">
      <div className="relative">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن متاجر، منتجات، عقارات، سيارات، عيادات..."
          className="h-14 pr-12 text-lg rounded-2xl"
          autoFocus
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(t.id)}
            className="shrink-0 gap-1.5 rounded-full"
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </Button>
        ))}
      </div>

      {loading && <p className="text-center text-muted-foreground py-8">جارٍ البحث...</p>}

      {!loading && query.length >= 2 && totalResults === 0 && (
        <p className="text-center text-muted-foreground py-12">لا توجد نتائج لـ "{query}"</p>
      )}

      {/* Stores */}
      {results.stores.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-foreground flex items-center gap-2"><Store className="w-5 h-5 text-primary" /> متاجر</h3>
          <div className="grid gap-3">
            {results.stores.map((s: any) => (
              <Link key={s.id} to={`/store/${s.user_id}`} className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:shadow-card transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  {s.logo_url ? <img src={s.logo_url} alt={s.store_name} className="w-full h-full rounded-xl object-cover" /> : <Store className="w-6 h-6 text-primary" />}
                </div>
                <div>
                  <p className="font-bold text-foreground">{s.store_name || "متجر"}</p>
                  <p className="text-sm text-muted-foreground">{s.category} • {s.address}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      {results.products.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-foreground flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-accent" /> منتجات</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {results.products.map((p: any) => (
              <Link key={p.id} to={`/store/${p.merchant_id}`} className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-card transition-shadow">
                {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-32 object-cover" />}
                <div className="p-3">
                  <p className="font-bold text-foreground text-sm">{p.name}</p>
                  <p className="text-primary font-bold mt-1">{p.price} جنيه</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Real Estate */}
      {results.real_estate.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-foreground flex items-center gap-2"><Building2 className="w-5 h-5 text-primary" /> عقارات</h3>
          <div className="grid gap-3">
            {results.real_estate.map((r: any) => (
              <Link key={r.id} to="/real-estate" className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:shadow-card transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.location} • {r.price} جنيه</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Vehicles */}
      {results.vehicles.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-foreground flex items-center gap-2"><Car className="w-5 h-5 text-accent" /> سيارات</h3>
          <div className="grid gap-3">
            {results.vehicles.map((v: any) => (
              <Link key={v.id} to="/vehicles" className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:shadow-card transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Car className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{v.title}</p>
                  <p className="text-sm text-muted-foreground">{v.brand} {v.model} • {v.price} جنيه</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Clinics */}
      {results.clinics.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-foreground flex items-center gap-2"><Stethoscope className="w-5 h-5 text-primary" /> عيادات ومعامل</h3>
          <div className="grid gap-3">
            {results.clinics.map((c: any) => (
              <Link key={c.id} to={`/clinic/${c.id}`} className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:shadow-card transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Stethoscope className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.specialty} • {c.address}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
