import { Star, MapPin, Store as StoreIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface StoreCardProps {
  store: {
    user_id: string;
    store_name: string | null;
    logo_url: string | null;
    category: string | null;
    address: string | null;
  };
}

const StoreCard = ({ store }: StoreCardProps) => {
  return (
    <Link to={`/store/${store.user_id}`}>
      <div className="group relative rounded-2xl bg-card border border-border overflow-hidden hover:shadow-card hover:border-primary/20 transition-all duration-300">
        <div className="relative h-36 bg-gradient-teal/10 flex items-center justify-center overflow-hidden">
          {store.logo_url ? (
            <img src={store.logo_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <StoreIcon className="w-12 h-12 text-muted-foreground/20" />
          )}
        </div>
        <div className="p-4 space-y-2">
          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
            {store.store_name || "متجر"}
          </h3>
          {store.category && <p className="text-xs text-muted-foreground">{store.category}</p>}
          {store.address && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />{store.address}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default StoreCard;
