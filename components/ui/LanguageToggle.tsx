"use client";

import { text } from "@/lib/i18n";
import { setLang, useLang } from "@/lib/useLang";

/**
 * One button that switches between Hindi and English.
 * It always shows the *other* language, written in that language,
 * so a person who reads only Hindi can still find "हिंदी".
 */
export default function LanguageToggle() {
  const lang = useLang();
  const t = text[lang];

  return (
    <button
      type="button"
      onClick={() => setLang(lang === "hi" ? "en" : "hi")}
      aria-label={t.switchToLabel}
      className="flex min-h-12 items-center gap-2 rounded-full border-2 border-blue-800 bg-white px-4 text-lg font-semibold text-blue-800 hover:bg-blue-50 active:bg-blue-100"
    >
      <span aria-hidden="true">🌐</span>
      {t.switchTo}
    </button>
  );
}
