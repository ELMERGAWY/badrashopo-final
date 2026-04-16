import HeroSection from "@/components/HeroSection";
import CategoriesSection from "@/components/CategoriesSection";
import FeaturedStores from "@/components/FeaturedStores";
import TrendingProducts from "@/components/TrendingProducts";
import FeaturesBar from "@/components/FeaturesBar";
import FeaturedAds from "@/components/FeaturedAds";

const Index = () => {
  return (
    <div className="pb-20 lg:pb-0">
      <FeaturedAds />
      <HeroSection />
      <CategoriesSection />
      <FeaturedStores />
      <TrendingProducts />
      <FeaturesBar />
    </div>
  );
};

export default Index;
