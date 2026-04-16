import { Truck, Shield, Zap, Headphones } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

const FeaturesBar = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Truck, title: t.features.fastDelivery, desc: t.features.fastDeliveryDesc },
    { icon: Shield, title: t.features.safePay, desc: t.features.safePayDesc },
    { icon: Zap, title: t.features.exclusiveOffers, desc: t.features.exclusiveOffersDesc },
    { icon: Headphones, title: t.features.support, desc: t.features.supportDesc },
  ];

  return (
    <section className="py-8 md:py-12 bg-gradient-teal">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-3 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/15 flex items-center justify-center">
                <f.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-bold text-primary-foreground">{f.title}</h3>
              <p className="text-xs text-primary-foreground/70 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesBar;
