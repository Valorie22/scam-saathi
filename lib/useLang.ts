"use client";

import { useEffect, useSyncExternalStore } from "react";

/** The app's two languages. Matches the `lang` field of POST /api/chat. */
export type Lang = "hi" | "en";

const STORAGE_KEY = "scam-saathi-lang";
const DEFAULT_LANG: Lang = "hi"; // Most of our users are more at ease in Hindi.

const listeners = new Set<() => void>();

function read(): Lang {
  return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "hi";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Keeps other open tabs in step too.
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Change the language everywhere in the app and remember it for next time. */
export function setLang(lang: Lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  listeners.forEach((notify) => notify());
}

/**
 * The current language. Every screen reads it from here, so switching
 * once on any screen switches the whole app, and it survives a reload.
 */
export function useLang(): Lang {
  const lang = useSyncExternalStore(subscribe, read, () => DEFAULT_LANG);

  // Tell the browser (and screen readers) which language the page is in.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return lang;
}
