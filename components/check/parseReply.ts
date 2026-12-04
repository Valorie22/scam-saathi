import { VERDICT_MARKERS, type Verdict } from "@/lib/prompts/check";

export type CheckReply =
  | { kind: "question"; text: string }
  | { kind: "verdict"; verdict: Verdict; text: string };

/**
 * Work out whether the AI asked a follow-up question or gave its answer,
 * using the marker at the end of the reply, and remove the marker so it
 * is never shown or read aloud.
 */
export function parseReply(reply: string): CheckReply {
  for (const [verdict, marker] of Object.entries(VERDICT_MARKERS) as [
    Verdict,
    string,
  ][]) {
    if (reply.includes(marker)) {
      return { kind: "verdict", verdict, text: stripMarkers(reply) };
    }
  }
  return { kind: "question", text: stripMarkers(reply) };
}

/** Remove any [[...]] marker the AI added. */
function stripMarkers(reply: string): string {
  return reply.replace(/\[\[[A-Z]+\]\]/g, "").replace(/\s+/g, " ").trim();
}
