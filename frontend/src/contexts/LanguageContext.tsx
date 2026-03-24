"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import fr from "@/locales/fr.json";

export type Locale = "fr" | "en" | "ar" | "es" | "ru";

const LOCALE_LOADERS: Record<Locale, () => Promise<Record<string, unknown>>> = {
  fr: async () => fr as Record<string, unknown>,
  en: async () => (await import("@/locales/en.json")).default as Record<string, unknown>,
  ar: async () => (await import("@/locales/ar.json")).default as Record<string, unknown>,
  es: async () => (await import("@/locales/es.json")).default as Record<string, unknown>,
  ru: async () => (await import("@/locales/ru.json")).default as Record<string, unknown>,
};

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
}

const LanguageContext = createContext<LanguageContextType | null>(null);

const LOCALE_STORAGE_KEY = "kitika-locale";

function getNested(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === "object" && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

function interpolate(str: string, vars: Record<string, string>): string {
  return str.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  const [translations, setTranslations] = useState<Record<string, unknown>>(fr as Record<string, unknown>);
  const cacheRef = useRef<Map<Locale, Record<string, unknown>>>(
    new Map<Locale, Record<string, unknown>>([["fr", fr as Record<string, unknown>]])
  );

  useEffect(() => {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (stored && ["fr", "en", "ar", "es", "ru"].includes(stored)) {
      setLocaleState(stored);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const cached = cacheRef.current.get(locale);
    if (cached) {
      setTranslations(cached);
      return;
    }

    (async () => {
      try {
        const next = await LOCALE_LOADERS[locale]();
        if (cancelled) return;
        cacheRef.current.set(locale, next);
        setTranslations(next);
      } catch {
        // fallback: garder les traductions courantes
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [locale]);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = newLocale;
      document.documentElement.dir = newLocale === "ar" ? "rtl" : "ltr";
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    }
  }, [locale]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const value = getNested(translations as Record<string, unknown>, key);
      if (value === undefined) return key;
      const strValue = String(value);
      if (!vars) return strValue;
      const strVars: Record<string, string> = {};
      for (const [k, v] of Object.entries(vars)) strVars[k] = String(v);
      return interpolate(strValue, strVars);
    },
    [translations]
  );

  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
