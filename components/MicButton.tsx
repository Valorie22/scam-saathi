"use client";

import { text, type TextKey } from "@/lib/i18n";
import { useListen, type ListenError } from "@/lib/speech";
import type { Lang } from "@/lib/useLang";

type MicButtonProps = {
  lang: Lang;
  /** Called with everything the user said, once they stop talking. */
  onResult: (text: string) => void;
  /** e.g. while waiting for the AI's reply. */
  disabled?: boolean;
};

const errorText: Record<ListenError, TextKey> = {
  unsupported: "micUnsupported",
  "no-permission": "micNoPermission",
  "no-speech": "micNoSpeech",
  network: "micNetwork",
  other: "micOther",
};

/**
 * One big round microphone button, used on every screen.
 * Tap once to talk; it stops by itself when the user pauses
 * (or they can tap again). Shows the words live as it hears them.
 *
 *   <MicButton lang={lang} onResult={(text) => ...} />
 */
export default function MicButton({ lang, onResult, disabled }: MicButtonProps) {
  const t = text[lang];
  const mic = useListen({ lang, onResult });

  const label = mic.listening ? t.micStop : t.micTap;

  return (
    <div className="isolate flex flex-col items-center gap-4 py-4">
      <button
        type="button"
        onClick={mic.listening ? mic.stop : mic.start}
        disabled={disabled}
        aria-label={label}
        aria-pressed={mic.listening}
        className={
          "relative flex h-28 w-28 items-center justify-center rounded-full text-5xl text-white shadow-lg transition-colors " +
          "disabled:cursor-not-allowed disabled:opacity-50 " +
          (mic.listening
            ? "bg-red-700 hover:bg-red-800"
            : "bg-blue-800 hover:bg-blue-900 active:bg-blue-950")
        }
      >
        {mic.listening && (
          <span
            aria-hidden="true"
            className="absolute -inset-3 -z-10 animate-pulse rounded-full bg-red-300/60"
          />
        )}
        <span aria-hidden="true" className="relative">
          {mic.listening ? "⏹️" : "🎤"}
        </span>
      </button>

      <p className="text-center text-xl font-bold">
        {mic.listening ? t.micListening : label}
      </p>

      {/* Live words while listening; screen readers announce them too. */}
      <div aria-live="polite" className="w-full">
        {mic.heard && (
          <p className="rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg">
            <span className="block text-base text-muted">{t.micHeard}</span>
            {mic.heard}
          </p>
        )}
      </div>

      {mic.error && (
        <p
          role="alert"
          className="w-full rounded-2xl bg-amber-100 px-4 py-3 text-center text-lg font-semibold text-amber-950"
        >
          <span aria-hidden="true">⚠️ </span>
          {t[errorText[mic.error]]}
        </p>
      )}
    </div>
  );
}
