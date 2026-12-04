"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BigButton from "@/components/ui/BigButton";
import { askAI, type AIMessage } from "@/lib/askAI";
import { SUMMARY_REQUEST } from "@/lib/prompts/help";
import { speak, stopSpeaking } from "@/lib/speech";
import type { Lang } from "@/lib/useLang";
import { helpText } from "./text";

type Status = "making" | "done" | "failed";

type ComplaintSummaryProps = {
  lang: Lang;
  /** The whole question-and-answer conversation from HelpChat. */
  messages: AIMessage[];
};

/** Split "Label: value" so the label can be shown in bold. */
function splitLine(line: string): [string, string] | null {
  const i = line.indexOf(":");
  if (i <= 0 || i > 40) return null;
  return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
}

/**
 * Part B, step 3: the written complaint, built from the user's answers.
 * They can hear it, copy it, send it on WhatsApp, or take it to cybercrime.gov.in.
 */
export default function ComplaintSummary({ lang, messages }: ComplaintSummaryProps) {
  const t = helpText[lang];
  const [status, setStatus] = useState<Status>("making");
  const [summary, setSummary] = useState("");
  const [copied, setCopied] = useState(false);
  const started = useRef(false);

  const make = useCallback(async () => {
    setStatus("making");
    try {
      const reply = await askAI("help", lang, [
        ...messages,
        { role: "user", content: SUMMARY_REQUEST },
      ]);
      setSummary(reply.replace(/\[\[[A-Z]+\]\]/g, "").trim());
      setStatus("done");
    } catch {
      setStatus("failed");
      void speak(t.summaryFailed, lang);
    }
  }, [lang, messages, t.summaryFailed]);

  // Make it once when the screen opens (the ref stops React's dev mode asking twice).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void make();
  }, [make]);

  useEffect(() => () => stopSpeaking(), []);

  // The text that is copied or shared: a heading, the facts, and where to report.
  const shareText = `${t.shareHeading}\n\n${summary}\n\n${t.shareFooter}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard can be blocked on some phones; the text is still on screen to select.
    }
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="summary-title" aria-live="polite">
      <h2 id="summary-title" className="text-2xl font-bold">
        {t.summaryTitle}
      </h2>

      {status === "making" && (
        <p className="text-center text-xl font-semibold text-muted">
          <span aria-hidden="true">⏳ </span>
          {t.summaryMaking}
        </p>
      )}

      {status === "failed" && (
        <div role="alert" className="flex flex-col gap-3">
          <p className="rounded-2xl bg-amber-100 px-4 py-3 text-lg font-semibold text-amber-950">
            <span aria-hidden="true">⚠️ </span>
            {t.summaryFailed}
          </p>
          <BigButton icon="🔁" label={t.retry} onClick={() => void make()} />
        </div>
      )}

      {status === "done" && (
        <>
          <p className="text-lg">{t.summaryIntro}</p>

          <dl className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-white p-5">
            {summary.split("\n").filter(Boolean).map((line, i) => {
              const parts = splitLine(line);
              return parts ? (
                <div key={i}>
                  <dt className="text-base font-bold text-muted">{parts[0]}</dt>
                  <dd className="text-xl leading-relaxed">{parts[1]}</dd>
                </div>
              ) : (
                <p key={i} className="text-xl leading-relaxed">
                  {line}
                </p>
              );
            })}
          </dl>

          <BigButton
            icon="🔊"
            label={t.readAloud}
            variant="plain"
            onClick={() => void speak(summary, lang)}
          />
          <BigButton
            icon="📋"
            label={copied ? t.copied : t.copy}
            variant="plain"
            onClick={() => void copy()}
          />
          <BigButton
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            icon="💬"
            label={t.whatsapp}
            hint={t.whatsappHint}
            variant="safe"
          />
          <BigButton href="tel:1930" icon="📞" label={t.call1930} variant="danger" />
          <BigButton
            href="https://cybercrime.gov.in"
            icon="🌐"
            label={t.reportOnline}
            variant="primary"
          />
        </>
      )}
    </section>
  );
}
