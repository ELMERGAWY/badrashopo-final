import { Link, useLocation } from "react-router-dom";
import { Home, Store, Stethoscope, Wrench, User } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

const MobileNav = () => {
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { to: "/home", icon: Home, label: t.nav.home },
    { to: "/marketplace", icon: Store, label: t.nav.marketplace },
    { to: "/clinics", icon: Stethoscope, label: t.nav.clinics },
    { to: "/craftsmen", icon: Wrench, label: t.nav.craftsmen },
    { to: "/profile", icon: User, label: t.nav.profile },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md lg:hidden">
      <div className="flex items-center justify-around h-16 px-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-xl transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : ""}`} />
              <span className="text-[9px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
