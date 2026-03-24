"use client";

import { useState, useRef, useEffect, useId } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Locale } from "@/contexts/LanguageContext";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
  { code: "es", label: "Español" },
  { code: "ru", label: "Русский" },
];

const LISTBOX_ID = "language-switcher-listbox";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonId = useId();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  const currentLabel = LOCALES.find((l) => l.code === locale)?.label ?? locale.toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        id={buttonId}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-700 hover:text-kitika-gold transition-colors border border-gray-300 rounded-md hover:border-kitika-gold/50 cursor-pointer min-w-14 sm:min-w-16"
        aria-label={t("lang.selectAria")}
        aria-haspopup="listbox"
        aria-controls={open ? LISTBOX_ID : undefined}
        {...(open
          ? ({ "aria-expanded": "true" } as const)
          : ({ "aria-expanded": "false" } as const))}
      >
        <span className="hidden sm:inline font-medium">{currentLabel}</span>
        <span className="sm:hidden font-medium text-xs">{locale.toUpperCase()}</span>
        <svg
          className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <ul
          id={LISTBOX_ID}
          role="listbox"
          aria-labelledby={buttonId}
          className="absolute right-0 mt-1 py-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 min-w-40 max-h-60 overflow-auto list-none m-0 p-0"
        >
          {LOCALES.map(({ code, label }) => {
            const selected = locale === code;
            const baseOption =
              "w-full text-left px-4 py-2.5 text-sm hover:bg-kitika-gold/10 transition-colors cursor-pointer";
            const pick = () => {
              setLocale(code);
              setOpen(false);
            };
            return (
              <li key={code} role="presentation">
                {selected ? (
                  <button
                    type="button"
                    role="option"
                    aria-selected="true"
                    onClick={pick}
                    className={`${baseOption} text-kitika-gold font-medium bg-kitika-gold/5`}
                  >
                    {label}
                  </button>
                ) : (
                  <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={pick}
                    className={`${baseOption} text-gray-700`}
                  >
                    {label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
