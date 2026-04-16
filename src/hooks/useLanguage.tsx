import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ar } from "@/i18n/ar";
import { en } from "@/i18n/en";

type Lang = "ar" | "en";
type Translations = typeof ar;

interface LanguageContextType {
  lang: Lang;
  t: Translations;
  setLang: (lang: Lang) => void;
  dir: "rtl" | "ltr";
}

const translations: Record<Lang, Translations> = { ar, en };

const LanguageContext = createContext<LanguageContextType>({
  lang: "ar",
  t: ar,
  setLang: () => {},
  dir: "rtl",
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem("app_lang");
    if (saved === "ar" || saved === "en") return saved;
    const browserLang = navigator.language.startsWith("ar") ? "ar" : "en";
    return browserLang;
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("app_lang", l);
  };

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, t: translations[lang], setLang, dir: lang === "ar" ? "rtl" : "ltr" }}>
      {children}
    </LanguageContext.Provider>
  );
};
