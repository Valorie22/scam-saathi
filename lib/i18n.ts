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
    micTap: "दबाइए और बोलिए",
    micListening: "सुन रहा हूँ… बोलिए",
    micStop: "बोलना खत्म? यहाँ दबाइए",
    micHeard: "आपने कहा:",
    micUnsupported:
      "यह ब्राउज़र आवाज़ नहीं सुन सकता। Chrome में खोलें या नीचे लिखें।",
    micNoPermission:
      "माइक बंद है। ऊपर पता वाली पट्टी में ताले के निशान को दबाकर माइक चालू करें।",
    micNoSpeech: "कुछ सुनाई नहीं दिया। फिर से दबाकर बोलिए।",
    micNetwork: "इंटरनेट धीमा है। फिर से कोशिश करें या लिखें।",
    micOther: "कुछ गड़बड़ हुई। फिर से दबाकर बोलिए।",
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
    micTap: "Tap and speak",
    micListening: "Listening… please speak",
    micStop: "Done? Tap here",
    micHeard: "You said:",
    micUnsupported:
      "This browser cannot listen. Open it in Chrome, or type below.",
    micNoPermission:
      "The microphone is off. Tap the lock icon in the address bar and allow the microphone.",
    micNoSpeech: "I didn't hear anything. Tap and speak again.",
    micNetwork: "The internet is slow. Try again, or type below.",
    micOther: "Something went wrong. Tap and speak again.",
  },
} satisfies Record<Lang, Record<string, string>>;

export type TextKey = keyof (typeof text)["en"];
