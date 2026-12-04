"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Lang } from "./useLang";

/*
  Speech helpers built on the browser's Web Speech API, so there is no extra
  service, key or cost. Chrome on Android (what most of our users have) and
  desktop Chrome/Edge support Hindi (hi-IN) and Indian English (en-IN).
*/

/** The browser speech code for each app language. */
export const SPEECH_LANG: Record<Lang, string> = {
  hi: "hi-IN",
  en: "en-IN",
};

// ---------------------------------------------------------------------------
// Listening (speech to text)
// ---------------------------------------------------------------------------

// TypeScript does not ship types for SpeechRecognition yet, so we describe
// only the parts we use.
type RecognitionResultEvent = {
  resultIndex: number;
  results: SpeechRecognitionResultList;
};

type RecognitionErrorEvent = { error: string };

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionCtor = new () => Recognition;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Why listening failed, so the screen can show a helpful message. */
export type ListenError =
  | "unsupported" // this browser cannot do speech to text
  | "no-permission" // the user (or browser) blocked the microphone
  | "no-speech" // we heard nothing
  | "network" // the browser's speech service could not be reached
  | "other";

function toListenError(code: string): ListenError {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "no-permission";
    case "no-speech":
    case "audio-capture":
      return "no-speech";
    case "network":
      return "network";
    default:
      return "other";
  }
}

const noSubscribe = () => () => {};

type UseListenOptions = {
  lang: Lang;
  /** Called once with everything the user said, after they stop talking. */
  onResult: (text: string) => void;
};

/**
 * Listen to the user once and turn their speech into text.
 *
 *   const mic = useListen({ lang, onResult: (text) => send(text) });
 *   mic.start();        // starts listening; stops by itself after a pause
 *   mic.heard           // words so far, to show live on screen
 *   mic.listening, mic.error, mic.supported
 */
export function useListen({ lang, onResult }: UseListenOptions) {
  // Checked on the client only, so the server render and first paint match.
  const supported = useSyncExternalStore(
    noSubscribe,
    () => getRecognitionCtor() !== null,
    () => false,
  );

  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [error, setError] = useState<ListenError | null>(null);

  const recognitionRef = useRef<Recognition | null>(null);
  const onResultRef = useRef(onResult);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError("unsupported");
      return;
    }

    recognitionRef.current?.abort();

    const recognition = new Ctor();
    recognition.lang = SPEECH_LANG[lang];
    recognition.continuous = false; // stop after the user pauses
    recognition.interimResults = true; // show words while they speak
    recognition.maxAlternatives = 1;

    let finalText = "";

    recognition.onstart = () => {
      setError(null);
      setHeard("");
      setListening(true);
    };

    recognition.onresult = (event) => {
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript + " ";
        else interimText += result[0].transcript;
      }
      setHeard((finalText + interimText).trim());
    };

    recognition.onerror = (event) => {
      // "aborted" happens when we stop it ourselves; not a real error.
      if (event.error !== "aborted") setError(toListenError(event.error));
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      const text = finalText.trim();
      if (text) onResultRef.current(text);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setError("other");
    }
  }, [lang]);

  /** Stop now and keep what was heard so far. */
  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  // Never leave the microphone on when the screen closes.
  useEffect(() => () => recognitionRef.current?.abort(), []);

  return { supported, listening, heard, error, start, stop };
}
