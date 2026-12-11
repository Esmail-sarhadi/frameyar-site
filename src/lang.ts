import { useEffect, useState } from "react";
import type { Lang } from "./i18n";

const KEY = "frameyar-site-lang";

/** Reads the persisted language, defaulting to Persian. Always try/catch: the site runs in sandboxed iframes. */
export function readLang(): Lang {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "en" ? "en" : "fa";
  } catch {
    return "fa";
  }
}

export function writeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    /* sandboxed: ignore */
  }
}

/** Language context without reactContext overhead: a tiny hook shared via document element. */
export function useLangState(): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>(readLang);
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "fa" ? "rtl" : "ltr";
    document.title =
      lang === "fa"
        ? "فریم‌یار، ویدیو بساز با HTML"
        : "Frameyar, make video with HTML";
  }, [lang]);
  const set = (l: Lang) => {
    writeLang(l);
    setLang(l);
  };
  return [lang, set];
}

/** true when the visitor prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
