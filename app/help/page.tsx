"use client";

import { useState } from "react";
import HelpChat from "@/components/help/HelpChat";
import UrgentSteps from "@/components/help/UrgentSteps";
import { helpText } from "@/components/help/text";
import BigButton from "@/components/ui/BigButton";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Screen from "@/components/ui/Screen";
import { text } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

type Step = "urgent" | "questions";

/**
 * Part B: "I've been scammed".
 * 1. Urgent steps first: call 1930 and the bank (no AI needed, works offline).
 * 2. Then calm questions, one at a time, to collect the facts for the complaint.
 */
export default function HelpPage() {
  const lang = useLang();
  const t = helpText[lang];
  const [step, setStep] = useState<Step>("urgent");

  return (
    <Screen
      title={t.title}
      backHref="/"
      backLabel={text[lang].back}
      headerRight={<LanguageToggle />}
    >
      {step === "urgent" ? (
        <>
          <UrgentSteps lang={lang} />
          <BigButton
            icon="📝"
            label={t.next}
            hint={t.nextHint}
            onClick={() => setStep("questions")}
          />
        </>
      ) : (
        <>
          {/* 1930 stays one tap away the whole time. */}
          <a
            href="tel:1930"
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-center text-lg font-bold text-red-800 underline underline-offset-4"
          >
            <span aria-hidden="true">📞</span>
            {t.call1930}
          </a>
          <HelpChat lang={lang} />
        </>
      )}
    </Screen>
  );
}
