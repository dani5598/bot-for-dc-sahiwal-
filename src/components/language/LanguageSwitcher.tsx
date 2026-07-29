"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import { LANGUAGES, languageMeta } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

/**
 * Language selector available on every citizen-facing surface, so a citizen can
 * switch between English, Urdu and Punjabi at any point in a conversation.
 */
export function LanguageSwitcher({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "inverted";
}) {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("nav.language")}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
          variant === "inverted"
            ? "text-white/90 hover:bg-white/15"
            : "text-foreground hover:bg-secondary"
        )}
      >
        <Globe className="size-4" aria-hidden />
        <span>{languageMeta(lang).native}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("nav.language")}
          className="absolute end-0 z-50 mt-1 w-44 overflow-hidden rounded-xl border bg-popover p-1 shadow-soft"
        >
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === lang}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm transition-colors",
                  l.code === lang
                    ? "bg-primary/10 font-semibold text-primary"
                    : "hover:bg-secondary"
                )}
              >
                <span className="flex flex-col leading-tight">
                  <span>{l.label}</span>
                  <span className="text-xs text-muted-foreground">{l.native}</span>
                </span>
                {l.code === lang && <Check className="size-4 shrink-0" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
