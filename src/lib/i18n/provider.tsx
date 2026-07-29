"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_LANGUAGE,
  isRtl,
  languageMeta,
  translate,
  type Language,
} from "./dictionaries";

const STORAGE_KEY = "dcs.language";

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  /** Class applied to script-sensitive text blocks (`urdu` / `punjabi`). */
  scriptClass: string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Client-side language state. The choice is persisted in localStorage so a
 * citizen who prefers Urdu keeps that preference across visits, and mirrored
 * onto <html lang/dir> so screen readers and text shaping behave correctly.
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(DEFAULT_LANGUAGE);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
      if (stored && ["en", "ur", "pa"].includes(stored)) setLangState(stored);
    } catch {
      /* storage unavailable — keep the default */
    }
  }, []);

  useEffect(() => {
    const meta = languageMeta(lang);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: (key: string) => translate(lang, key),
      dir: languageMeta(lang).dir,
      isRtl: isRtl(lang),
      scriptClass: lang === "ur" ? "urdu" : lang === "pa" ? "punjabi" : "",
    }),
    [lang, setLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Render-safe fallback so a component can be used outside the provider
    // (e.g. in an isolated Storybook-style page) without crashing.
    return {
      lang: DEFAULT_LANGUAGE,
      setLang: () => {},
      t: (key: string) => translate(DEFAULT_LANGUAGE, key),
      dir: "ltr",
      isRtl: false,
      scriptClass: "",
    };
  }
  return ctx;
}
