import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { LanguageProvider } from "@/hooks/useLanguage";
import Index from "./pages/Index";
import MarketplacePage from "./pages/MarketplacePage";
import RealEstatePage from "./pages/RealEstatePage";
import VehiclesPage from "./pages/VehiclesPage";
import AuthPage from "./pages/AuthPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ProfilePage from "./pages/ProfilePage";
import AdminPage from "./pages/AdminPage";
import OnboardingPage from "./pages/OnboardingPage";
import LandingPage from "./pages/LandingPage";
import WalletPage from "./pages/WalletPage";
import OrdersPage from "./pages/OrdersPage";
import MerchantOrdersPage from "./pages/MerchantOrdersPage";
import MerchantProductsPage from "./pages/MerchantProductsPage";
import CourierDashboard from "./pages/CourierDashboard";
import StorePage from "./pages/StorePage";
import SearchPage from "./pages/SearchPage";
import ClinicsPage from "./pages/ClinicsPage";
import ClinicPage from "./pages/ClinicPage";
import ClinicDashboard from "./pages/ClinicDashboard";
import BookingTracker from "./pages/BookingTracker";
import SchoolBusPage from "./pages/SchoolBusPage";
import CraftsmenPage from "./pages/CraftsmenPage";
import CraftsmanDashboard from "./pages/CraftsmanDashboard";
import NotFound from "./pages/NotFound";
import Layout from "./components/Layout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/booking/:token" element={<BookingTracker />} />
            <Route element={<Layout />}>
              <Route path="/home" element={<Index />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/store/:merchantId" element={<StorePage />} />
              <Route path="/real-estate" element={<RealEstatePage />} />
              <Route path="/vehicles" element={<VehiclesPage />} />
              <Route path="/clinics" element={<ClinicsPage />} />
              <Route path="/clinic/:clinicId" element={<ClinicPage />} />
              <Route path="/clinic-dashboard" element={<ClinicDashboard />} />
              <Route path="/school-bus" element={<SchoolBusPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/craftsmen" element={<CraftsmenPage />} />
              <Route path="/craftsman-dashboard" element={<CraftsmanDashboard />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/merchant/orders" element={<MerchantOrdersPage />} />
              <Route path="/merchant/products" element={<MerchantProductsPage />} />
              <Route path="/courier" element={<CourierDashboard />} />
            </Route>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
