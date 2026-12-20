import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'te' | 'hi';

export const LANGUAGE_OPTIONS: Array<{ code: Language; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const MESSAGES: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.features': 'Features',
    'nav.ai': 'AI Healthcare',
    'nav.medicine': 'Medicine ID',
    'nav.services': 'Services',
    'nav.nutrition': 'Nutrition',
    'nav.about': 'About',
    'nav.login': 'Login',
    'nav.getStarted': 'Get Started',
    'hero.headline': 'Healthcare Guidance, Powered by AI. Designed Around You.',
    'hero.sub': 'Discover a smarter way to understand your health, medicines, nutrition, and healthcare services with your multilingual AI companion.',
    'hero.ctaPrimary': 'Start Your Health Journey',
    'hero.ctaSecondary': 'Explore Saathi AI',
  },
  te: {
    'nav.home': 'హోమ్',
    'nav.features': 'ఫీచర్లు',
    'nav.ai': 'AI ఆరోగ్యం',
    'nav.medicine': 'మందుల గుర్తింపు',
    'nav.services': 'సేవలు',
    'nav.nutrition': 'పోషకాహారం',
    'nav.about': 'మా గురించి',
    'nav.login': 'లాగిన్',
    'nav.getStarted': 'ప్రారంభించండి',
    'hero.headline': 'AI ఆధారిత ఆరోగ్య మార్గదర్శనం. మీ కోసం రూపొందించబడింది.',
    'hero.sub': 'మీ బహుభాషా AI సహచరుడితో మీ ఆరోగ్యం, మందులు, పోషకాహారం మరియు ఆరోగ్య సేవలను సులభంగా అర్థం చేసుకోండి.',
    'hero.ctaPrimary': 'ఆరోగ్య ప్రయాణం ప్రారంభించండి',
    'hero.ctaSecondary': 'సాథీ AI చూడండి',
  },
  hi: {
    'nav.home': 'होम',
    'nav.features': 'सुविधाएँ',
    'nav.ai': 'AI स्वास्थ्य',
    'nav.medicine': 'दवा पहचान',
    'nav.services': 'सेवाएँ',
    'nav.nutrition': 'पोषण',
    'nav.about': 'हमारे बारे में',
    'nav.login': 'लॉगिन',
    'nav.getStarted': 'शुरू करें',
    'hero.headline': 'AI से संचालित स्वास्थ्य मार्गदर्शन। आपके लिए निर्मित।',
    'hero.sub': 'अपने बहुभाषी AI साथी के साथ अपने स्वास्थ्य, दवाओं, पोषण और स्वास्थ्य सेवाओं को सरल भाषा में समझें।',
    'hero.ctaPrimary': 'अपनी स्वास्थ्य यात्रा शुरू करें',
    'hero.ctaSecondary': 'साथी AI एक्सप्लोर करें',
  },
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('saathi_language') as Language | null;
    return saved && ['en', 'te', 'hi'].includes(saved) ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLangState(lang);
    localStorage.setItem('saathi_language', lang);
  };

  const t = (key: string) => MESSAGES[language][key] || MESSAGES.en[key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
