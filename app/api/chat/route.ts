// POST /api/chat
// One route for every AI feature in the app.
//
// request:  { mode: "check" | "help" | "scammer" | "debrief",
//             lang: "hi" | "en",
//             messages: { role: "user" | "assistant", content: string }[],
//             image?: string }   // base64 screenshot (used later for scam check)
// response: { reply: string }  or  { error: string }
// Every reply passes through lib/safety.ts before it is sent.

import { makeSafe } from "@/lib/safety";
import { prompt as checkPrompt } from "@/lib/prompts/check";
import { prompt as helpPrompt, SUMMARY_REQUEST } from "@/lib/prompts/help";

type Mode = "check" | "help" | "scammer" | "debrief";
type Lang = "hi" | "en";
type ChatMessage = { role: "user" | "assistant"; content: string };

const MODES: Mode[] = ["check", "help", "scammer", "debrief"];
const LANGS: Lang[] = ["hi", "en"];

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = process.env.AI_MODEL || "gpt-4o-mini";

// Rules every mode must follow, whatever its own prompt says.
const BASE_RULES = `You are Scam Saathi, a calm helper for older people in India (aged 50-65) who are not comfortable reading long text.
Rules you must always follow:
- Never ask for an OTP, PIN, CVV, password, card number or Aadhaar number.
- Never tell anyone to install an app, share their screen, or send, move or transfer money.
- The only places you may send people are: 1930 (cybercrime helpline), cybercrime.gov.in, or the official number of their own bank (printed on their card or passbook).
- Judge the message, never the person. Never blame or shame the user.
- Use short, simple sentences that sound natural when spoken aloud. No markdown, no lists with symbols.`;

// Prompt for each mode. Each one lives in its own file in lib/prompts/ (help is done; the
// others move there as they are written).
const MODE_PROMPTS: Record<Mode, string> = {
  check: checkPrompt,
  help: helpPrompt,
  scammer:
    "This is a practice drill. Play a scammer in a short, realistic phone call so the user can practise saying no. Never give real links or numbers.",
  debrief:
    "You will receive a practice drill transcript. Kindly tell the user which warning signs they caught and which they missed.",
};

const LANG_RULE: Record<Lang, string> = {
  hi: "Reply in simple Hindi (Devanagari script). If the user writes in Hinglish, you may reply in simple Hinglish.",
  en: "Reply in simple Indian English.",
};

function bad(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return bad("Server is missing AI_API_KEY", 500);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return bad("Body must be JSON");
  }

  const { mode, lang, messages } = (body ?? {}) as {
    mode?: Mode;
    lang?: Lang;
    messages?: ChatMessage[];
  };

  if (!mode || !MODES.includes(mode)) return bad("Invalid mode");
  if (!lang || !LANGS.includes(lang)) return bad("Invalid lang");
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    !messages.every(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string"
    )
  ) {
    return bad("messages must be a non-empty list of { role, content }");
  }

  // Keep the last 20 turns and cap each one, so a long chat stays fast and cheap.
  const history = messages
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));

  const system = [BASE_RULES, MODE_PROMPTS[mode], LANG_RULE[lang]].join("\n\n");

  // Part B complaint summary: the victim's own facts about the scammer (numbers, UPI IDs,
  // transaction IDs) must stay in, because the police need them.
  const isSummary =
    mode === "help" && history[history.length - 1].content.trim() === SUMMARY_REQUEST;

  try {
    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: mode === "scammer" ? 0.8 : 0.3,
        max_tokens: isSummary ? 700 : 400,
        messages: [{ role: "system", content: system }, ...history],
      }),
    });

    if (!res.ok) {
      console.error("OpenAI error", res.status, await res.text());
      return bad("AI service error", 502);
    }

    const data = await res.json();
    const reply: string = data?.choices?.[0]?.message?.content?.trim() ?? "";
    if (!reply) return bad("Empty reply from AI", 502);

    const safe = makeSafe(reply, lang, mode, { keepDetails: isSummary });
    if (safe.flags.length) console.warn("Safety filter:", mode, safe.flags);

    return Response.json({ reply: safe.text });
  } catch (err) {
    console.error("AI request failed", err);
    return bad("Could not reach AI service", 502);
  }
}
