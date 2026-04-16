import { Outlet } from "react-router-dom";
import Header from "./Header";
import MobileNav from "./MobileNav";
import CartSidebar from "./CartSidebar";
import { CartProvider } from "@/context/cart";

const Layout = () => {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-background font-cairo">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <MobileNav />
        <CartSidebar />
      </div>
    </CartProvider>
  );
};

export default Layout;
