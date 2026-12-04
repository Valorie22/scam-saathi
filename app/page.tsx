"use client";

import BigButton from "@/components/ui/BigButton";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Screen from "@/components/ui/Screen";
import { text } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/** Home: three big choices, one for each part of the app. */
export default function Home() {
  const lang = useLang();
  const t = text[lang];

  return (
    <Screen title={t.homeTitle} headerRight={<LanguageToggle />}>
      <BigButton href="/check" icon="🔍" label={t.check} hint={t.checkHint} />
      <BigButton
        href="/help"
        icon="🆘"
        label={t.help}
        hint={t.helpHint}
        variant="danger"
      />
      <BigButton
        href="/drill"
        icon="🎭"
        label={t.drill}
        hint={t.drillHint}
        variant="plain"
      />

      {/* Always visible, in case someone has just lost money. */}
      <a
        href="tel:1930"
        className="mt-auto flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-center text-lg font-bold text-red-800 underline underline-offset-4"
      >
        <span aria-hidden="true">📞</span>
        {t.emergency}
      </a>
    </Screen>
  );
}
