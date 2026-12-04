"use client";

import { useEffect } from "react";
import BigButton from "@/components/ui/BigButton";
import { speak, stopSpeaking } from "@/lib/speech";
import type { Lang } from "@/lib/useLang";
import { helpText } from "./text";

/**
 * The first thing a scam victim sees: call 1930 and call the bank.
 * Shown and read aloud the moment the screen opens, well inside 15 seconds.
 * Needs no AI and no internet, so it works even if everything else fails.
 */
export default function UrgentSteps({ lang }: { lang: Lang }) {
  const t = helpText[lang];

  // Speak straight away (and again if the language is switched).
  useEffect(() => {
    void speak(t.spoken, lang);
    return () => stopSpeaking();
  }, [t.spoken, lang]);

  return (
    <section className="flex flex-col gap-4" aria-labelledby="urgent-title">
      <h2 id="urgent-title" className="sr-only">
        {t.stepsTitle}
      </h2>

      <BigButton
        href="tel:1930"
        icon="📞"
        label={t.call1930}
        hint={t.call1930Hint}
        variant="danger"
      />
      {/* "tel:" with no number opens the dialer: the user types the number from their own card,
          so the app never shows a bank number that could be wrong. */}
      <BigButton
        href="tel:"
        icon="🏦"
        label={t.callBank}
        hint={t.callBankHint}
        variant="primary"
      />

      <button
        type="button"
        onClick={() => void speak(t.spoken, lang)}
        className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg font-semibold"
      >
        <span aria-hidden="true">🔊</span>
        {t.listenAgain}
      </button>

      <div className="rounded-2xl border-2 border-line bg-white p-5">
        <p className="mb-3 text-xl font-bold">{t.stepsTitle}</p>
        <ol className="flex list-decimal flex-col gap-3 pl-6 text-lg">
          {t.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <a
        href="https://cybercrime.gov.in"
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-blue-50 px-4 py-3 text-center text-lg font-bold text-blue-900 underline underline-offset-4"
      >
        <span aria-hidden="true">🌐</span>
        {t.reportOnline}
      </a>

      <p className="text-lg text-muted">{t.notYourFault}</p>
    </section>
  );
}
