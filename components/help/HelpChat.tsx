"use client";

import { useEffect, useRef, useState } from "react";
import MicButton from "@/components/MicButton";
import BigButton from "@/components/ui/BigButton";
import { askAI, type AIMessage } from "@/lib/askAI";
import { READY_MARKER } from "@/lib/prompts/help";
import { speak, stopSpeaking } from "@/lib/speech";
import type { Lang } from "@/lib/useLang";
import { helpText } from "./text";

/** Safety net: stop asking after this many answers even if the AI hasn't said it is done. */
const MAX_ANSWERS = 8;

type Status = "asking" | "thinking" | "failed" | "ready";

type HelpChatProps = {
  lang: Lang;
  /** Called once all the facts are collected, with the whole conversation (for the summary). */
  onReady?: (messages: AIMessage[]) => void;
};

/**
 * Part B, step 2: calm questions, one at a time, to collect the facts for a complaint.
 * The user answers by voice or by typing. Each question is shown and read aloud.
 */
export default function HelpChat({ lang, onReady }: HelpChatProps) {
  const t = helpText[lang];

  // The first question is fixed, so it appears instantly without waiting for the AI.
  const [messages, setMessages] = useState<AIMessage[]>([
    { role: "assistant", content: t.firstQuestion },
  ]);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<Status>("asking");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Read the first question aloud when the chat opens.
  useEffect(() => {
    void speak(t.firstQuestion, lang);
    return () => stopSpeaking();
    // Only on open: later questions are spoken as they arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the newest question in view on small screens.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  async function send(answer: string) {
    const content = answer.trim();
    if (!content || status === "thinking" || status === "ready") return;

    stopSpeaking();
    const history: AIMessage[] = [...messages, { role: "user", content }];
    setMessages(history);
    setDraft("");
    setStatus("thinking");

    try {
      const raw = await askAI("help", lang, history);
      const done = raw.includes(READY_MARKER);
      const reply = raw.split(READY_MARKER).join("").trim();
      const all: AIMessage[] = [...history, { role: "assistant", content: reply }];
      setMessages(all);

      const answers = all.filter((m) => m.role === "user").length;
      if (done || answers >= MAX_ANSWERS) {
        setStatus("ready");
        void speak(done ? reply : t.ready, lang);
        onReady?.(all);
      } else {
        setStatus("asking");
        void speak(reply, lang);
      }
    } catch {
      // Put the answer back so nothing the user said is lost.
      setMessages(messages);
      setDraft(content);
      setStatus("failed");
      void speak(t.failed, lang);
    }
  }

  const busy = status === "thinking";
  const canAnswer = status === "asking" || status === "failed";

  return (
    <section className="flex flex-col gap-4" aria-labelledby="help-chat-title">
      <h2 id="help-chat-title" className="text-2xl font-bold">
        {t.chatTitle}
      </h2>

      {/* The conversation so far. New questions are announced to screen readers. */}
      <ol aria-live="polite" className="flex flex-col gap-3">
        {messages.map((m, i) => (
          <li
            key={i}
            className={
              m.role === "assistant"
                ? "mr-6 rounded-2xl border-2 border-line bg-white px-4 py-3 text-xl leading-relaxed"
                : "ml-6 rounded-2xl bg-blue-50 px-4 py-3 text-lg text-blue-950"
            }
          >
            <span className="block text-base font-bold text-muted">
              <span aria-hidden="true">{m.role === "assistant" ? "🤝 " : "🙂 "}</span>
              {m.role === "assistant" ? t.saathi : t.you}
            </span>
            {m.content}
          </li>
        ))}
      </ol>

      {busy && (
        <p className="text-center text-xl font-semibold text-muted">
          <span aria-hidden="true">⏳ </span>
          {t.thinking}
        </p>
      )}

      {status === "failed" && (
        <div role="alert" className="flex flex-col gap-3">
          <p className="rounded-2xl bg-amber-100 px-4 py-3 text-lg font-semibold text-amber-950">
            <span aria-hidden="true">⚠️ </span>
            {t.failed}
          </p>
          <BigButton href="tel:1930" icon="📞" label={t.call1930Short} variant="danger" />
        </div>
      )}

      {canAnswer && (
        <>
          <MicButton lang={lang} onResult={(spoken) => void send(spoken)} disabled={busy} />

          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">{t.typeLabel}</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.typePlaceholder}
              rows={3}
              className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg placeholder:text-stone-400 focus:border-blue-800 focus:outline-none"
            />
          </label>

          <BigButton
            icon="➡️"
            label={t.send}
            onClick={() => void send(draft)}
            disabled={!draft.trim()}
          />
        </>
      )}

      {status === "ready" && (
        <p className="rounded-2xl bg-green-50 px-4 py-3 text-lg font-semibold text-green-900">
          <span aria-hidden="true">✅ </span>
          {t.ready}
        </p>
      )}

      <div ref={bottomRef} />
    </section>
  );
}
