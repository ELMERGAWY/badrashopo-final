import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, MapPin, User, ShoppingCart, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import NotificationBell from "./NotificationBell";
import LanguageSwitcher from "./LanguageSwitcher";
import { useCart } from "@/context/cart";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [zone] = useState("البدرشين");
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();
  const { t } = useLanguage();
  const cart = useCart();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  const navLinks = [
    { to: "/home", label: t.nav.home },
    { to: "/marketplace", label: t.nav.marketplace },
    { to: "/clinics", label: t.nav.clinics },
    { to: "/craftsmen", label: t.nav.craftsmen },
    { to: "/real-estate", label: t.nav.realEstate },
    { to: "/vehicles", label: t.nav.vehicles },
    { to: "/school-bus", label: t.nav.buses },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/home" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-teal flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">م</span>
          </div>
          <span className="text-xl font-bold text-foreground hidden sm:block">{t.appName}</span>
        </Link>

        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">
          <MapPin className="w-4 h-4 text-primary" />
          <span>{zone}</span>
        </button>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full h-10 pr-10 pl-4 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </form>

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          {user && <NotificationBell />}
          <Link to="/search" className="md:hidden">
            <Button variant="ghost" size="icon"><Search className="w-5 h-5" /></Button>
          </Link>
          <Button variant="ghost" size="icon" className="relative" onClick={() => cart.open()} aria-label="Open cart">
            <ShoppingCart className="w-5 h-5" />
            {cart.itemCount > 0 && (
              <span className="absolute -top-1 -left-1 min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {cart.itemCount}
              </span>
            )}
          </Button>
          {user ? (
            <Link to="/profile">
              <Button variant="ghost" size="icon"><User className="w-5 h-5" /></Button>
            </Link>
          ) : (
            <Link to="/auth">
              <Button size="sm" className="bg-gradient-teal text-primary-foreground rounded-lg gap-1">
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">{t.nav.login}</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
