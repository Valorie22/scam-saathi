import type { Lang } from "./useLang";

/**
 * All on-screen text for the shared screens, in both languages.
 * Keep sentences short and spoken-sounding: many users will hear them read aloud.
 */
export const text = {
  hi: {
    appName: "स्कैम साथी",
    back: "वापस",
    switchTo: "English",
    switchToLabel: "Switch to English",
    homeTitle: "नमस्ते! आज क्या मदद करूँ?",
    check: "क्या यह धोखा है?",
    checkHint: "मैसेज या कॉल जाँचें",
    help: "मेरे साथ धोखा हुआ",
    helpHint: "अभी क्या करें",
    drill: "अभ्यास करें",
    drillHint: "धोखेबाज़ को ना कहना सीखें",
    emergency: "पैसे कट गए? तुरंत 1930 पर कॉल करें",
  },
  en: {
    appName: "Scam Saathi",
    back: "Back",
    switchTo: "हिंदी",
    switchToLabel: "हिंदी में बदलें (Switch to Hindi)",
    homeTitle: "Hello! How can I help today?",
    check: "Is this a scam?",
    checkHint: "Check a message or call",
    help: "I've been scammed",
    helpHint: "What to do right now",
    drill: "Practice",
    drillHint: "Learn to say no to scammers",
    emergency: "Lost money? Call 1930 right away",
  },
} satisfies Record<Lang, Record<string, string>>;

export type TextKey = keyof (typeof text)["en"];
