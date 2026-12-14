// Force refresh to resolve stale context issues
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translationsPt, translationsEn, translationsEs, translationsZhCN, translationsZhTW } from "@/translations";
import { translationsDe } from "@/translations/de";
import { translationsFr } from "@/translations/fr";
import { translationsIt } from "@/translations/it";
import { setTlLanguage } from "@/lib/tl";
import { useCurrency } from './CurrencyContext';
import { currentPrefix, getPathPrefix, isPrefixExcluded, prefixForLanguage, stripPrefix, withPrefix } from '@/lib/langPrefix';

export type SiteLanguage = 'pt' | 'en' | 'es' | 'de' | 'fr' | 'it';
type Language = SiteLanguage | 'zh-CN' | 'zh-TW';
/** de/fr/it reuse the English layout copy where a page has no own translation. */
const baseLanguage = (l: Language): Language => (l === 'de' || l === 'fr' || l === 'it' ? 'en' : l);
type Currency = 'BRL' | 'USD' | 'EUR' | 'CNY';

interface LocaleContextType {
  /** Language for page logic; German/French/Italian report 'en' so untranslated page copy falls back to English. */
  language: Language;
  /** The language the visitor actually chose. */
  siteLanguage: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  t: (key: string) => string;
  formatPrice: (priceBrl: number) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

const STORAGE_KEY = 'tocorime-locale';
const CURRENCY_MANUAL_KEY = 'tocorime-currency-manual';
const currencyForLanguage = (lang: string): Currency =>
  lang === 'pt' ? 'BRL' : lang === 'de' || lang === 'fr' || lang === 'it' ? 'EUR' : 'USD';
const readManualCurrency = (): Currency | null => {
  try { return (window.localStorage.getItem(CURRENCY_MANUAL_KEY) as Currency) || null; } catch { return null; }
};

// The URL is authoritative: /pt and /es select their language; other public
// URLs are English. The head script handles one-time browser redirection.
const detectLocale = (): { language: Language; currency: Currency } => {
  if (typeof window === 'undefined') return { language: 'en', currency: 'USD' };
  const prefixLang = currentPrefix();
  if (prefixLang) return { language: prefixLang, currency: prefixLang === 'pt' ? 'BRL' : 'USD' };

  // Keep the existing additional languages explicit in the URL as well.
  const urlLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
  if (urlLang === 'de' || urlLang === 'fr' || urlLang === 'it') {
    return { language: urlLang, currency: 'EUR' };
  }
  return { language: 'en', currency: 'USD' };
};

const persistLocale = (lang: Language, curr: Currency) => {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ language: lang, currency: curr, savedAt: Date.now() }),
    );
  } catch {}
};

export const LocaleProvider = ({ children }: { children: ReactNode }) => {
  const detected = detectLocale();
  const initial = { language: detected.language, currency: (typeof window !== 'undefined' && readManualCurrency()) || currencyForLanguage(detected.language) };
  const [language, setLanguageState] = useState<Language>(initial.language);
  const [currency, setCurrencyState] = useState<Currency>(initial.currency);
  const { rates } = useCurrency();
  const location = useLocation();

  // Additional languages retain their existing ?lang= representation.
  useEffect(() => {
    if (currentPrefix()) return;
    const urlLang = new URLSearchParams(location.search).get('lang')?.toLowerCase();
    const next: Language = urlLang === 'de' || urlLang === 'fr' || urlLang === 'it' ? urlLang : 'en';
    if (next !== language) {
      const curr = readManualCurrency() || currencyForLanguage(next);
      setLanguageState(next);
      setCurrencyState(curr);
      persistLocale(next, curr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const setLanguage = (lang: Language) => {
    const curr = readManualCurrency() || currencyForLanguage(lang);
    persistLocale(lang, curr);
    if (typeof window !== 'undefined') {
      const logical = stripPrefix(window.location.pathname);
      if (!isPrefixExcluded(logical)) {
        const target = prefixForLanguage(lang);
        const params = new URLSearchParams(window.location.search);
        if (lang === 'de' || lang === 'fr' || lang === 'it') params.set('lang', lang);
        else params.delete('lang');
        const search = params.toString() ? `?${params.toString()}` : '';
        const destination = withPrefix(logical, target) + search + window.location.hash;
        if (destination !== window.location.pathname + window.location.search + window.location.hash) {
          window.location.assign(destination);
          return;
        }
      }
    }
    setLanguageState(lang);
    setCurrencyState(curr);
  };

  // Prefixed mode: admin/checkout leave the prefix; raw <a href="/..."> links keep it.
  useEffect(() => {
    const prefix = currentPrefix();
    if (!prefix) return;
    if (isPrefixExcluded(location.pathname)) {
      window.location.replace(location.pathname + location.search + location.hash);
    }
  }, [location.pathname]);

  useEffect(() => {
    const prefix = currentPrefix();
    if (!prefix) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="/"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('//') || getPathPrefix(href.split(/[?#]/)[0])) return;
      a.setAttribute('href', withPrefix(href.split(/[?#]/)[0], prefix) + href.slice(href.split(/[?#]/)[0].length));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  const setCurrency = (curr: Currency) => {
    try { window.localStorage.setItem(CURRENCY_MANUAL_KEY, curr); } catch {}
    setCurrencyState(curr);
    persistLocale(language, curr);
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang =
        language === 'pt'    ? 'pt-BR'
        : language === 'es'  ? 'es'
        : language === 'de' || language === 'fr' || language === 'it' ? language
        : language === 'zh-CN' ? 'zh-Hans'
        : language === 'zh-TW' ? 'zh-Hant'
        : 'en';
    }
  }, [language]);

  const t = (key: string) => {
    const map: any = {
      pt: translationsPt,
      en: translationsEn,
      es: translationsEs,
      de: translationsDe,
      fr: translationsFr,
      it: translationsIt,
      'zh-CN': translationsZhCN,
      'zh-TW': translationsZhTW,
    };
    // Fallback to English when a key is missing in the chosen language.
    return map[language]?.[key] || translationsEn[key as keyof typeof translationsEn] || key;
  };

  const formatPrice = (priceBrl: number) => {
    if (!priceBrl) return "";

    // rates são multiplicadores (ex: 0.20 para USD se 1 USD = 5 BRL)
    const converted = priceBrl * (rates[currency] || 1);

    const locale =
      language === 'en'    ? 'en-US'
      : language === 'es'  ? 'es-ES'
      : language === 'de'  ? 'de-DE'
      : language === 'fr'  ? 'fr-FR'
      : language === 'it'  ? 'it-IT'
      : language === 'zh-CN' ? 'zh-CN'
      : language === 'zh-TW' ? 'zh-TW'
      : 'pt-BR';

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
    }).format(converted);
  };

  setTlLanguage(language);

  return (
    <LocaleContext.Provider value={{ language: baseLanguage(language), siteLanguage: language, setLanguage, currency, setCurrency, t, formatPrice }}>
      {children}
    </LocaleContext.Provider>
  );
};

export const useLocale = () => {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used within a LocaleProvider');
  return context;
};

/** Visitor's chosen language, safe outside the provider (falls back to English). */
export const useSiteLanguage = () => useContext(LocaleContext)?.siteLanguage ?? 'en';
