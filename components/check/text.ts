import type { Lang } from "@/lib/useLang";

/** Text for Part A: "Is this a scam?" */
export const checkText = {
  hi: {
    title: "क्या यह धोखा है?",
    intro:
      "मैसेज पढ़कर सुनाइए, या कॉल के बारे में बताइए। मैं बताऊँगा कि यह धोखा है या नहीं।",
    typeLabel: "या मैसेज यहाँ लिखें / चिपकाएँ",
    typePlaceholder: "जैसे: आपका KYC बंद हो गया है, इस लिंक पर…",
    checkButton: "जाँचें",
    checking: "जाँच रहा हूँ…",
    answerTitle: "मेरा जवाब",
    listenAgain: "फिर से सुनें",
    newCheck: "नया मैसेज जाँचें",
    failed:
      "अभी जवाब नहीं मिल पाया। इंटरनेट देखकर फिर से 'जाँचें' दबाइए। पैसे कट गए हों तो तुरंत 1930 पर कॉल करें।",
    privacy: "OTP, PIN या पासवर्ड कभी न बताएँ, मुझे भी नहीं।",
  },
  en: {
    title: "Is this a scam?",
    intro:
      "Read the message out loud, or tell me about the call. I'll tell you if it looks like a scam.",
    typeLabel: "Or type / paste the message here",
    typePlaceholder: "e.g. Your KYC is blocked, click this link…",
    checkButton: "Check it",
    checking: "Checking…",
    answerTitle: "My answer",
    listenAgain: "Listen again",
    newCheck: "Check another message",
    failed:
      "I couldn't get an answer just now. Check your internet and tap 'Check it' again. If you've lost money, call 1930 right away.",
    privacy: "Never share an OTP, PIN or password, not even with me.",
  },
} satisfies Record<Lang, Record<string, string>>;
