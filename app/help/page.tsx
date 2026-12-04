"use client";

import UrgentSteps from "@/components/help/UrgentSteps";
import { helpText } from "@/components/help/text";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Screen from "@/components/ui/Screen";
import { text } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/** Part B: "I've been scammed". Urgent steps first, then (next) calm questions. */
export default function HelpPage() {
  const lang = useLang();

  return (
    <Screen
      title={helpText[lang].title}
      backHref="/"
      backLabel={text[lang].back}
      headerRight={<LanguageToggle />}
    >
      <UrgentSteps lang={lang} />
    </Screen>
  );
}
