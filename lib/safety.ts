// Safety filter for every AI reply, run in /api/chat before the reply reaches the user.
//
// The prompt already tells the AI the rules. This is the second lock, in case the AI breaks them:
//   1. Never ask for an OTP, PIN, CVV, password, card or Aadhaar number.
//   2. Never tell anyone to install an app, share their screen, or send / move money.
//   3. Only point to 1930, cybercrime.gov.in, or the bank's official number. Any other phone
//      number or link is removed.
//   4. Never blame or insult the user.
//
// It works sentence by sentence: a sentence that breaks a rule is dropped. Warnings such as
// "Never share your OTP" and questions such as "Did you share your OTP?" are kept.

export type Lang = "hi" | "en";
export type Mode = "check" | "help" | "scammer" | "debrief";

export type SafetyResult = {
  text: string;
  // Which rules fired, for server logs and testing. Never shown to the user.
  flags: string[];
};

// Words for the secret details nobody should ever be asked for.
const SECRET =
  /\b(otp|o\.t\.p|one[\s-]?time[\s-]?password|upi\s?pin|atm\s?pin|m-?pin|pin|cvv|password|passcode|code|card\s?number|aadhaar|aadhar)\b|ओटीपी|पिन|सीवीवी|पासवर्ड|कोड|आधार/i;

// Asking someone to give or type something.
const ASK =
  /\b(tell|share|give|send|enter|provide|type|say|read\s?out|confirm|verify|bata\w*|bhej\w*|de\s?do|dijiye|daal\w*|likh\w*)\b|बता|भेज|दीजिए|दें|डाल|लिख|शेयर/i;

// Remote-access apps, installing things, sharing the screen.
const INSTALL =
  /\b(any\s?desk|team\s?viewer|quick\s?support|rust\s?desk|airdroid|apk|install\w*|download\w*|remote\s?access|screen\s?shar\w*|share\s+(your\s+)?screen)\b|इंस्टॉल|डाउनलोड|स्क्रीन\s?शेयर/i;

// Clicking or opening a link, or scanning a QR code.
const OPEN_LINK =
  /\b(click|tap|open|visit|press|khol\w*|daba\w*)\b.*\b(link|website|site|url)\b|\bscan\w*\b.*\bqr\b|\bqr\b.*\bscan\w*\b|लिंक.*(खोल|दबा|क्लिक)|(खोल|दबा|क्लिक).*लिंक|(qr|क्यूआर).*स्कैन/i;

// Moving money.
const MONEY_VERB =
  /\b(transfer\w*|send|pay|deposit|move|rtgs|neft|imps|bhej\w*|jama|daal\w*|dal\s?do)\b|ट्रांसफर|भेज|जमा|डाल|भुगतान/i;
const MONEY_WORD =
  /\b(money|rs\.?|rupees?|amount|funds?|paisa|paise|lakh|safe\s?account|rbi\s?account)\b|₹|पैसे|पैसा|रुपये|रकम|लाख|सुरक्षित\s?खाते/i;

// Insults or blaming the person.
const BLAME =
  /\b(stupid|foolish|fool|idiot|dumb|careless|your\s+(own\s+)?fault|should\s+have\s+known|bewakoof|pagal)\b|बेवकूफ|मूर्ख|आपकी\s?गलती|लापरवाह/i;
// Kind sentences that contain a blame word but say the opposite ("This is not your fault").
const NOT_BLAME =
  /\b(not|never)\s+(your\s+(own\s+)?fault|careless|stupid|foolish)|aapki\s+galti\s+nahi|आपकी\s?गलती\s?नहीं/gi;

// Words that turn a sentence into a warning ("never share", "don't install", "OTP mat batana") ...
// Kept strict on purpose: "if", "not" or the Hinglish "na" ("OTP bata do na") are NOT enough.
const NEGATION =
  /\b(never|don'?t|do\s+not|does\s+not|doesn'?t|should\s*n[o']t|must\s*n[o']t|won'?t|no\s?one|nobody|avoid|refus\w*|say\s+no|uninstall|mat|nahi|nahin|kabhi)\b|मत|नहीं|कभी|हटा|मना/i;
// ... or into a question about what already happened ("Did you share your OTP?", "Did they ask ...?") ...
const PAST_QUESTION =
  /\b(did\s+(you|they|he|she|anyone|someone|the\s+\w+)|have\s+you|had\s+you|how\s+much|kya\s+aapne|aapne|kitne|kitna)\b|क्या\s?आपने|आपने|कितने|कितना/i;
// ... or into a description of what the scammer / message did ("They want you to share your OTP").
const DESCRIBES_SCAMMER =
  /\b(they|he|she|caller|scammer|fraudster|sender|message|sms)\s+(want\w*|ask\w*|told|tell\w*|said|say\w*|tr(y|ies|ied))\b|\b(unhone|unhon\s?ne)\b|\bmaang\w*|उन्होंने|मांग/i;

// Phone-number-like runs of 10+ digits (with optional +, spaces or dashes). Masked digits
// like 98XXXXXX21 count too, so a half-hidden scam number is not read out.
const PHONE = /\+?\d[\dXx*\s-]{8,}[\dXx*]/g;
// Links: http(s)://..., www..., or bare domains like sbi-kyc.xyz/verify
const LINK =
  /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|net|org|xyz|top|info|online|site|live|club|shop|co|ly|me|io|app|link|tk|ml|ga|cf|gq)\b(?:\/\S*)?/gi;

const ALLOWED_LINK = /^(https?:\/\/)?(www\.)?cybercrime\.gov\.in(\/\S*)?$/i;
const ALLOWED_NUMBERS = new Set(["1930", "112"]);

const REPLACE = {
  hi: {
    phone: "आपके बैंक कार्ड पर लिखा नंबर",
    link: "(लिंक हटाया गया)",
    fallback:
      "मैं इसमें मदद नहीं कर सकता। अगर पैसे गए हैं तो तुरंत 1930 पर कॉल करें और अपने बैंक के आधिकारिक नंबर पर बात करें। आप cybercrime.gov.in पर शिकायत भी कर सकते हैं।",
  },
  en: {
    phone: "the number printed on your bank card",
    link: "(link removed)",
    fallback:
      "I can't help with that. If money has gone, call 1930 right now and call your bank on the official number printed on your card. You can also report it at cybercrime.gov.in.",
  },
} as const;

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function isWarningOrQuestion(sentence: string): boolean {
  return (
    NEGATION.test(sentence) ||
    PAST_QUESTION.test(sentence) ||
    DESCRIBES_SCAMMER.test(sentence)
  );
}

// Returns the name of the rule this sentence breaks, or null if it is fine.
function brokenRule(sentence: string, mode: Mode): string | null {
  if (BLAME.test(sentence.replace(NOT_BLAME, ""))) return "blame";

  // In the drill the AI is *playing* a scammer, so it is allowed to ask for an OTP or money:
  // that is what the user practises refusing. Links and numbers are still removed below.
  if (mode === "scammer") return null;

  if (isWarningOrQuestion(sentence)) return null;
  if (SECRET.test(sentence) && ASK.test(sentence)) return "asks-for-secret";
  if (INSTALL.test(sentence)) return "install-or-screen-share";
  if (OPEN_LINK.test(sentence)) return "open-link-or-scan-qr";
  if (MONEY_VERB.test(sentence) && MONEY_WORD.test(sentence)) return "move-money";
  return null;
}

function scrubNumbers(sentence: string, lang: Lang, flags: string[]): string {
  return sentence.replace(PHONE, (match) => {
    const digits = match.replace(/[^\dXx*]/g, "");
    if (digits.length < 10 || ALLOWED_NUMBERS.has(digits)) return match;
    flags.push("unofficial-number");
    return REPLACE[lang].phone;
  });
}

function scrubLinks(sentence: string, lang: Lang, flags: string[]): string {
  return sentence.replace(LINK, (match) => {
    const clean = match.replace(/[.,!?)]+$/, "");
    if (ALLOWED_LINK.test(clean)) return match;
    flags.push("unofficial-link");
    return REPLACE[lang].link;
  });
}

// Control markers the screens rely on, e.g. [[SCAM]] (Part A) or [[READY]] (Part B).
const MARKER = /\[\[[A-Z]+\]\]/g;

export type SafetyOptions = {
  /**
   * Keep phone numbers, UPI IDs, links and transaction IDs as they are. Only for the Part B
   * complaint summary: there they are facts the victim gave us about the scammer, and the
   * police need them. The rules about secrets, installs, money and blame still apply.
   */
  keepDetails?: boolean;
};

export function makeSafe(
  reply: string,
  lang: Lang,
  mode: Mode,
  { keepDetails = false }: SafetyOptions = {}
): SafetyResult {
  const flags: string[] = [];

  // Take the markers out first, so dropping a sentence can never drop a marker.
  const markers = reply.match(MARKER) ?? [];
  const body = reply.replace(MARKER, "");

  // Work line by line so a multi-line answer (like the complaint summary) keeps its lines.
  const lines: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    const kept: string[] = [];
    for (const sentence of splitSentences(line)) {
      const rule = brokenRule(sentence, mode);
      if (rule) {
        flags.push(rule);
        continue;
      }
      kept.push(
        keepDetails
          ? sentence
          : scrubLinks(scrubNumbers(sentence, lang, flags), lang, flags)
      );
    }
    if (kept.length) lines.push(kept.join(" "));
  }

  const text = lines.join("\n").trim();
  const tail = markers.length ? ` ${markers.join(" ")}` : "";
  if (!text) {
    return { text: REPLACE[lang].fallback + tail, flags: [...flags, "fallback"] };
  }
  return { text: text + tail, flags };
}
