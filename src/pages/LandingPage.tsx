import { Link } from "react-router-dom";
import { Store, Truck, ShoppingBag, Shield, Wallet, MapPin, Clock, Star, ArrowLeft, CheckCircle, Users, Zap, Car, Home, Gift, RotateCcw, Heart, Percent, Stethoscope, FlaskConical, Bus, CreditCard, Bell, TrendingUp, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import heroImage from "@/assets/hero-bg.jpg";

const LandingPage = () => {
  const { user } = useAuth();

  const features = [
    { icon: Store, title: "سجّل متجرك", desc: "افتح متجرك الإلكتروني واوصل لآلاف العملاء. مجاني تماماً حتى أول طلب!", color: "bg-primary" },
    { icon: Truck, title: "اشتغل كمندوب", desc: "سجّل كمندوب واكسب من كل توصيلة. لا تدفع شيء حتى تستلم أول أوردر.", color: "bg-accent" },
    { icon: Stethoscope, title: "احجز عند دكتور", desc: "احجز موعدك عند أقرب دكتور أو معمل وتابع دورك لحظة بلحظة.", color: "bg-primary" },
    { icon: Wrench, title: "اطلب صنايعي", desc: "سباك، كهربائي، نقاش — اطلب أي صنايعي في منطقتك بأسعار واضحة ومحددة.", color: "bg-accent" },
    { icon: Bus, title: "توصيل المدارس", desc: "احجز مقعد لابنك في أقرب باص مدرسة. نظام مقاعد ذكي وتأكيد فوري.", color: "bg-primary" },
  ];

  const customerBenefits = [
    { icon: Gift, title: "عروض حصرية يومياً", desc: "خصومات وعروض من متاجر منطقتك مش هتلاقيها في أي مكان تاني." },
    { icon: RotateCcw, title: "إرجاع سهل", desc: "المتجر في منطقتك! لو في مشكلة رجّع المنتج بسهولة — مفيش شحن ولا تعقيد." },
    { icon: Clock, title: "توصيل سريع", desc: "متوسط التوصيل 20 دقيقة! لأن كل حاجة من منطقتك." },
    { icon: Heart, title: "دعم تجار منطقتك", desc: "كل طلب بتعمله بتدعم اقتصاد منطقتك وبتساعد جيرانك التجار." },
    { icon: Percent, title: "أسعار أقل", desc: "بدون وسطاء ولا عمولات كبيرة — الأسعار زي ما هي في المحل." },
    { icon: MapPin, title: "كل حاجة قريبة", desc: "اكتشف محلات ومطاعم وخدمات ما كنتش تعرف إنها موجودة جنبك." },
  ];

  const howItWorks = [
    { step: "1", title: "سجّل حسابك مجاناً", desc: "اختار نوع حسابك — التسجيل مجاني للجميع بدون أي رسوم." },
    { step: "2", title: "أكمل بياناتك وانشر", desc: "ارفع بياناتك ومنتجاتك. التجار والمناديب: بعد موافقة الإدارة." },
    { step: "3", title: "ابدأ بدون أي دفع!", desc: "لا تدفع شيء حتى تستلم أول طلب ناجح. ابدأ الآن بدون مخاطر!" },
  ];

  const businessModel = [
    {
      title: "تاجر / صاحب محل",
      icon: Store,
      color: "border-primary",
      model: "مجاني حتى أول أوردر",
      features: [
        "التسجيل والنشر مجاني تماماً",
        "أضف منتجاتك وعروضك فوراً بعد الموافقة",
        "لا تدفع شيء حتى تستلم أول طلب ناجح",
        "بعد أول أوردر: شحن المحفظة بحد أدنى 500 ج.م",
        "2 جنيه فقط عمولة على كل طلب",
        "عروض وخصومات وتسويق متقدم مجاناً",
      ],
    },
    {
      title: "مندوب توصيل",
      icon: Truck,
      color: "border-accent",
      model: "مجاني حتى أول توصيلة",
      features: [
        "التسجيل مجاني بعد رفع المستندات",
        "ابدأ استلام الطلبات فوراً بعد الموافقة",
        "لا تدفع شيء حتى أول توصيلة ناجحة",
        "بعد أول توصيلة: شحن المحفظة بحد أدنى 100 ج.م",
        "أنت بتحدد سعر التوصيل",
      ],
    },
    {
      title: "دكتور / معمل تحاليل",
      icon: Stethoscope,
      color: "border-primary",
      model: "اشتراك 500 ج.م/شهر",
      features: [
        "التسجيل مجاني — ادفع بعد الموافقة",
        "نظام حجز مواعيد ذكي وطابور هجين",
        "سجل طبي لكل مريض",
        "زيارات منزلية (عمولة 20 ج.م/زيارة)",
        "إشعارات تلقائية للمرضى",
      ],
    },
    {
      title: "عقارات وسيارات",
      icon: Car,
      color: "border-accent",
      model: "3 إعلانات مقابل رسم بسيط",
      features: [
        "أعلن عن عقار أو سيارة بسهولة",
        "500 ج.م مقابل 3 إعلانات",
        "وصول لآلاف المستخدمين في منطقتك",
        "إدارة إعلاناتك من حسابك",
        "دعم فني متواصل",
      ],
    },
  ];

  const stats = [
    { value: "+120", label: "متجر مسجّل", icon: Store },
    { value: "+5000", label: "مستخدم نشط", icon: Users },
    { value: "20 د", label: "متوسط التوصيل", icon: Clock },
    { value: "4.8", label: "تقييم العملاء", icon: Star },
  ];

  const authLink = user ? "/home" : "/auth";
  const authLabel = user ? "ادخل للمنصة" : "سجّل مجاناً";

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-teal flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">منطقتي</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/home">
                <Button size="sm" className="bg-gradient-gold text-accent-foreground font-bold shadow-gold">ادخل للمنصة</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">تسجيل دخول</Button>
                </Link>
                <Link to="/auth">
                  <Button size="sm" className="bg-gradient-gold text-accent-foreground font-bold shadow-gold">سجّل مجاناً</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-[600px] md:min-h-[700px] flex items-center overflow-hidden pt-16">
        <div className="absolute inset-0">
          <img src={heroImage} alt="سوق منطقتي" className="w-full h-full object-cover" loading="eager" />
          <div className="absolute inset-0 bg-gradient-hero" />
        </div>
        <div className="relative container py-20 md:py-32">
          <div className="max-w-2xl space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse-gold" />
              <span className="text-sm font-semibold text-gold-light">ابدأ مجاناً — لا تدفع حتى أول أوردر!</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight text-primary-foreground">
              كل اللي محتاجه<br /><span className="text-gradient-gold">من منطقتك</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 max-w-lg leading-relaxed">
              منصة محلية تربط بين التجار والعملاء والأطباء وباصات المدارس. سجّل مجاناً ولا تدفع شيء إلا بعد أول طلب ناجح!
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to={authLink}>
                <Button size="lg" className="bg-gradient-gold text-accent-foreground font-bold text-lg h-14 px-8 shadow-gold w-full sm:w-auto">
                  {authLabel}<ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button size="lg" variant="outline" className="h-14 px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 w-full sm:w-auto">إزاي الموضوع بيشتغل؟</Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-16 z-10">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-card rounded-2xl border border-border p-5 text-center shadow-card">
                <stat.icon className="w-6 h-6 text-accent mx-auto mb-2" />
                <div className="text-2xl md:text-3xl font-black text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works - Business Model */}
      <section id="how-it-works" className="py-20 md:py-28">
        <div className="container space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-foreground">إزاي الموضوع بيشتغل؟</h2>
            <p className="text-muted-foreground text-lg">ابدأ مجاناً — لا تدفع شيء حتى أول طلب ناجح!</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((item) => (
              <div key={item.step} className="relative text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-gradient-gold mx-auto flex items-center justify-center shadow-gold">
                  <span className="text-2xl font-black text-accent-foreground">{item.step}</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Highlight box */}
          <div className="bg-accent/5 border-2 border-accent/20 rounded-3xl p-8 text-center space-y-3 max-w-2xl mx-auto">
            <TrendingUp className="w-10 h-10 text-accent mx-auto" />
            <h3 className="text-xl font-bold text-foreground">بدون مخاطر — ادفع بعد ما تكسب!</h3>
            <p className="text-muted-foreground leading-relaxed">
              سجّل متجرك أو كمندوب مجاناً. انشر منتجاتك واستقبل طلبات بدون أي رسوم.
              <br />فقط بعد أول طلب ناجح، اشحن محفظتك لتستمر في استقبال الطلبات والإشعارات.
            </p>
          </div>
        </div>
      </section>

      {/* Customer Benefits */}
      <section id="benefits" className="py-20 md:py-28 bg-muted/50">
        <div className="container space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-foreground">ليه تسجّل في منطقتي؟</h2>
            <p className="text-muted-foreground text-lg">تسجيلك مجاني تماماً — واستمتع بمميزات مش هتلاقيها غير هنا</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {customerBenefits.map((b) => (
              <div key={b.title} className="bg-card rounded-3xl border border-border p-8 space-y-4 hover:shadow-card transition-shadow group">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <b.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-xl font-bold text-foreground">{b.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-28">
        <div className="container space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-foreground">منصة واحدة لكل الأطراف</h2>
            <p className="text-muted-foreground text-lg">سواء كنت تاجر أو مندوب أو عميل أو دكتور — ابدأ مجاناً!</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-card rounded-3xl border border-border p-8 space-y-4 hover:shadow-card transition-shadow group">
                <div className={`w-14 h-14 rounded-2xl ${f.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold text-foreground">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who can join - with business model */}
      <section className="py-20 md:py-28 bg-muted/50">
        <div className="container space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-foreground">مين يقدر يسجّل؟</h2>
            <p className="text-muted-foreground text-lg">الكل مرحب بيه — ابدأ مجاناً ولا تدفع إلا بعد ما تكسب</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {businessModel.map((plan) => (
              <div key={plan.title} className={`bg-card rounded-3xl border-2 ${plan.color} p-6 space-y-5`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <plan.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{plan.title}</h3>
                </div>
                <div className="inline-block px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-bold">{plan.model}</div>
                <ul className="space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-success shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Link to={authLink}>
                  <Button className="w-full bg-gradient-teal text-primary-foreground font-bold mt-2">{authLabel}</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-20 md:py-28">
        <div className="container space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <Shield className="w-12 h-12 text-primary mx-auto" />
            <h2 className="text-3xl md:text-4xl font-black text-foreground">أمان وثقة</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {[
              { icon: Shield, title: "تحقق من الهوية", desc: "جميع المناديب والتجار يتم التحقق من بياناتهم والموافقة عليهم من الإدارة قبل التفعيل." },
              { icon: Wallet, title: "لا تدفع مقدماً", desc: "ابدأ مجاناً تماماً. لا تدفع شيء حتى تستلم أول طلب ناجح وتبدأ تكسب فعلياً." },
              { icon: Zap, title: "موافقة إدارية", desc: "كل حساب تاجر أو مندوب أو باص يتم مراجعته ورفع المستندات قبل التفعيل." },
              { icon: Users, title: "إخلاء مسؤولية", desc: "المنصة وسيط فقط وغير مسؤولة عن أي معاملات مباشرة بين الأطراف." },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-5 bg-card rounded-2xl border border-border">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="bg-gradient-teal rounded-3xl p-10 md:p-16 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-black text-primary-foreground">جاهز تبدأ؟ {user ? "ادخل للمنصة!" : "سجّل مجاناً!"}</h2>
            <p className="text-primary-foreground/80 text-lg max-w-md mx-auto">
              انضم لآلاف المستخدمين. ابدأ بدون أي رسوم — لا تدفع شيء حتى أول طلب ناجح!
            </p>
            <Link to={authLink}>
              <Button size="lg" className="bg-gradient-gold text-accent-foreground font-bold text-lg h-14 px-10 shadow-gold">
                {authLabel}<ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-10">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-teal flex items-center justify-center">
                <MapPin className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">منطقتي</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              © 2025 منطقتي. جميع الحقوق محفوظة. المنصة وسيط وغير مسؤولة عن المعاملات المباشرة بين الأطراف.
            </p>
            <div className="flex items-center gap-4">
              <Link to={authLink} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {user ? "المنصة" : "تسجيل دخول"}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
