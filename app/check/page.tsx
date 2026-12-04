"use client";

import { useState } from "react";
import { parseReply } from "@/components/check/parseReply";
import { checkText } from "@/components/check/text";
import MicButton from "@/components/MicButton";
import BigButton from "@/components/ui/BigButton";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Screen from "@/components/ui/Screen";
import { askAI, type AIMessage } from "@/lib/askAI";
import { text } from "@/lib/i18n";
import { ANSWER_NOW, MAX_QUESTIONS, type Verdict } from "@/lib/prompts/check";
import { speak, stopSpeaking } from "@/lib/speech";
import { useLang } from "@/lib/useLang";

/**
 * input    → the user gives the message
 * checking → waiting for the AI
 * question → the AI asked a follow-up; the user answers
 * answered → the AI gave its verdict
 * failed   → the request failed; the user can try again
 */
type Phase = "input" | "checking" | "question" | "answered" | "failed";

/**
 * Part A: "Is this a scam?"
 * The user speaks or types the message (or describes the call). The AI may
 * ask up to 2 short follow-up questions, then gives a verdict, one reason
 * and one next step, which we read aloud.
 */
export default function CheckPage() {
  const lang = useLang();
  const t = checkText[lang];

  const [phase, setPhase] = useState<Phase>("input");
  const [draft, setDraft] = useState(""); // the message, or the answer to a question
  const [history, setHistory] = useState<AIMessage[]>([]);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ verdict: Verdict; text: string } | null>(
    null,
  );

  // Speaking more adds to what is already there, so a long message
  // can be read out in parts.
  function addSpoken(spoken: string) {
    setDraft((prev) => (prev ? `${prev} ${spoken}` : spoken));
  }

  async function send(messages: AIMessage[], asked: number) {
    setPhase("checking");
    setHistory(messages);
    try {
      const reply = parseReply(await askAI("check", lang, messages));
      const mustAnswer = asked >= MAX_QUESTIONS;

      if (reply.kind === "question" && !mustAnswer) {
        setHistory([...messages, { role: "assistant", content: reply.text }]);
        setQuestionsAsked(asked + 1);
        setQuestion(reply.text);
        setDraft("");
        setPhase("question");
        speak(reply.text, lang);
        return;
      }

      // Out of questions but the AI asked another one anyway:
      // give a safe "not sure" answer instead of showing a question.
      const final =
        reply.kind === "verdict"
          ? { verdict: reply.verdict, text: reply.text }
          : { verdict: "unsure" as const, text: t.unsureFallback };
      setAnswer(final);
      setPhase("answered");
      speak(final.text, lang);
    } catch {
      setPhase("failed");
      speak(t.failed, lang);
    }
  }

  /** Send the first message, or the answer to a follow-up question. */
  function submit(content = draft.trim()) {
    if (!content || phase === "checking") return;
    stopSpeaking();
    // After the last allowed question, ask the AI to answer now.
    const finalTurn = questionsAsked >= MAX_QUESTIONS;
    const userTurn: AIMessage = {
      role: "user",
      content: finalTurn ? `${content}\n\n${ANSWER_NOW}` : content,
    };
    send([...history, userTurn], questionsAsked);
  }

  function reset() {
    stopSpeaking();
    setPhase("input");
    setDraft("");
    setHistory([]);
    setQuestionsAsked(0);
    setQuestion("");
    setAnswer(null);
  }

  const busy = phase === "checking";
  const firstMessage = history.find((m) => m.role === "user")?.content;

  return (
    <Screen
      title={t.title}
      backHref="/"
      backLabel={text[lang].back}
      headerRight={<LanguageToggle />}
    >
      {phase === "input" && (
        <>
          <p className="text-lg">{t.intro}</p>
          <MicButton lang={lang} onResult={addSpoken} />
          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">{t.typeLabel}</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.typePlaceholder}
              rows={4}
              className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg placeholder:text-stone-400 focus:border-blue-800 focus:outline-none"
            />
          </label>
          <BigButton
            icon="🔍"
            label={t.checkButton}
            onClick={() => submit()}
            disabled={!draft.trim()}
          />
        </>
      )}

      {/* Once sent, keep the original message in view for context. */}
      {phase !== "input" && firstMessage && (
        <section className="rounded-2xl bg-stone-100 px-4 py-3">
          <h2 className="text-base font-semibold text-muted">{t.yourMessage}</h2>
          <p className="line-clamp-3 text-lg">
            {firstMessage.replace(ANSWER_NOW, "").trim()}
          </p>
        </section>
      )}

      {/* Status, questions and answers are announced to screen readers. */}
      <div aria-live="polite" className="flex flex-col gap-4">
        {busy && (
          <p className="text-center text-xl font-semibold text-muted">
            <span aria-hidden="true">⏳ </span>
            {t.checking}
          </p>
        )}

        {phase === "question" && (
          <section className="rounded-2xl border-2 border-blue-800 bg-blue-50 px-5 py-4">
            <h2 className="mb-1 text-lg font-bold text-blue-900">
              <span aria-hidden="true">❓ </span>
              {t.questionTitle} ({questionsAsked}/{MAX_QUESTIONS})
            </h2>
            <p className="text-xl leading-relaxed">{question}</p>
          </section>
        )}

        {phase === "failed" && (
          <p
            role="alert"
            className="rounded-2xl bg-amber-100 px-4 py-3 text-lg font-semibold text-amber-950"
          >
            <span aria-hidden="true">⚠️ </span>
            {t.failed}
          </p>
        )}

        {phase === "answered" && answer && (
          <section className="rounded-2xl border-2 border-line bg-white px-5 py-4">
            <h2 className="mb-2 text-lg font-bold text-muted">{t.answerTitle}</h2>
            <p className="text-xl leading-relaxed">{answer.text}</p>
          </section>
        )}
      </div>

      {phase === "question" && (
        <>
          <MicButton lang={lang} onResult={addSpoken} />
          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">{t.answerLabel}</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg focus:border-blue-800 focus:outline-none"
            />
          </label>
          <BigButton
            icon="📨"
            label={t.sendAnswer}
            onClick={() => submit()}
            disabled={!draft.trim()}
          />
          <BigButton
            icon="🤷"
            label={t.dontKnow}
            variant="plain"
            onClick={() => submit(t.dontKnow)}
          />
        </>
      )}

      {phase === "failed" && (
        <>
          <BigButton
            icon="🔁"
            label={t.tryAgain}
            onClick={() => send(history, questionsAsked)}
          />
          <BigButton icon="✏️" label={t.newCheck} variant="plain" onClick={reset} />
        </>
      )}

      {phase === "answered" && answer && (
        <>
          <BigButton
            icon="🔊"
            label={t.listenAgain}
            variant="plain"
            onClick={() => speak(answer.text, lang)}
          />
          <BigButton icon="🔁" label={t.newCheck} onClick={reset} />
        </>
      )}

      <p className="mt-auto text-center text-base text-muted">
        <span aria-hidden="true">🔒 </span>
        {t.privacy}
      </p>
    </Screen>
  );
}
