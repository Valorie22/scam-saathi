"use client";

import { useState } from "react";
import { checkText } from "@/components/check/text";
import MicButton from "@/components/MicButton";
import BigButton from "@/components/ui/BigButton";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Screen from "@/components/ui/Screen";
import { askAI } from "@/lib/askAI";
import { text } from "@/lib/i18n";
import { speak, stopSpeaking } from "@/lib/speech";
import { useLang } from "@/lib/useLang";

type Status = "idle" | "checking" | "answered" | "failed";

/**
 * Part A: "Is this a scam?"
 * The user speaks or types the message (or describes the call),
 * we ask the AI and read its answer aloud.
 */
export default function CheckPage() {
  const lang = useLang();
  const t = checkText[lang];

  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [answer, setAnswer] = useState("");

  // Speaking more adds to what is already there, so a long message
  // can be read out in parts.
  function addSpoken(spoken: string) {
    setMessage((prev) => (prev ? `${prev} ${spoken}` : spoken));
  }

  async function check() {
    const content = message.trim();
    if (!content || status === "checking") return;

    setStatus("checking");
    setAnswer("");
    try {
      const reply = await askAI("check", lang, [{ role: "user", content }]);
      setAnswer(reply);
      setStatus("answered");
      speak(reply, lang);
    } catch {
      setStatus("failed");
      speak(t.failed, lang);
    }
  }

  function reset() {
    stopSpeaking();
    setMessage("");
    setAnswer("");
    setStatus("idle");
  }

  const busy = status === "checking";

  return (
    <Screen
      title={t.title}
      backHref="/"
      backLabel={text[lang].back}
      headerRight={<LanguageToggle />}
    >
      {status !== "answered" && (
        <>
          <p className="text-lg">{t.intro}</p>

          <MicButton lang={lang} onResult={addSpoken} disabled={busy} />

          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">{t.typeLabel}</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.typePlaceholder}
              rows={4}
              disabled={busy}
              className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg placeholder:text-stone-400 focus:border-blue-800 focus:outline-none"
            />
          </label>

          <BigButton
            icon="🔍"
            label={busy ? t.checking : t.checkButton}
            onClick={check}
            disabled={busy || !message.trim()}
          />
        </>
      )}

      {/* Status and answers are announced to screen readers as they appear. */}
      <div aria-live="polite" className="flex flex-col gap-4">
        {busy && (
          <p className="text-center text-xl font-semibold text-muted">
            <span aria-hidden="true">⏳ </span>
            {t.checking}
          </p>
        )}

        {status === "failed" && (
          <p
            role="alert"
            className="rounded-2xl bg-amber-100 px-4 py-3 text-lg font-semibold text-amber-950"
          >
            <span aria-hidden="true">⚠️ </span>
            {t.failed}
          </p>
        )}

        {status === "answered" && (
          <>
            <section className="rounded-2xl border-2 border-line bg-white px-5 py-4">
              <h2 className="mb-2 text-lg font-bold text-muted">
                {t.answerTitle}
              </h2>
              <p className="whitespace-pre-line text-xl leading-relaxed">
                {answer}
              </p>
            </section>

            <BigButton
              icon="🔊"
              label={t.listenAgain}
              variant="plain"
              onClick={() => speak(answer, lang)}
            />
            <BigButton icon="🔁" label={t.newCheck} onClick={reset} />
          </>
        )}
      </div>

      <p className="mt-auto text-center text-base text-muted">
        <span aria-hidden="true">🔒 </span>
        {t.privacy}
      </p>
    </Screen>
  );
}
