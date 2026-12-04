import type { Lang } from "./useLang";

export type AIMode = "check" | "help" | "scammer" | "debrief";
export type AIMessage = { role: "user" | "assistant"; content: string };

/** Longest we wait for a reply before giving up, so nobody stares at a spinner. */
const TIMEOUT_MS = 25_000;

/**
 * Ask the AI through our own /api/chat route (the key never reaches the phone).
 * Returns the reply text, already checked by the safety filter on the server.
 * Throws an Error if the request fails or times out.
 */
export async function askAI(
  mode: AIMode,
  lang: Lang,
  messages: AIMessage[],
  image?: string,
): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, lang, messages, image }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const data = (await res.json().catch(() => ({}))) as {
    reply?: string;
    error?: string;
  };
  if (!res.ok || !data.reply) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data.reply;
}
