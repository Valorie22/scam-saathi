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
      "अभी जवाब नहीं मिल पाया। इंटरनेट देखकर 'फिर से कोशिश करें' दबाइए। पैसे कट गए हों तो तुरंत 1930 पर कॉल करें।",
    privacy: "OTP, PIN या पासवर्ड कभी न बताएँ, मुझे भी नहीं।",
    yourMessage: "आपका मैसेज",
    questionTitle: "एक छोटा सवाल",
    answerLabel: "या जवाब यहाँ लिखें",
    sendAnswer: "जवाब भेजें",
    dontKnow: "पता नहीं",
    tryAgain: "फिर से कोशिश करें",
    unsureFallback:
      "मैं पक्का नहीं कह सकता। कोई लिंक न खोलें और कोई OTP न बताएँ। अपने कार्ड या पासबुक पर छपे बैंक के नंबर पर फ़ोन करके पूछें।",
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
      "I couldn't get an answer just now. Check your internet and tap 'Try again'. If you've lost money, call 1930 right away.",
    privacy: "Never share an OTP, PIN or password, not even with me.",
    yourMessage: "Your message",
    questionTitle: "One quick question",
    answerLabel: "Or type your answer here",
    sendAnswer: "Send answer",
    dontKnow: "I don't know",
    tryAgain: "Try again",
    unsureFallback:
      "I am not sure. Don't open any link and don't share any OTP. Call your bank on the number printed on your card or passbook and ask them.",
  },
} satisfies Record<Lang, Record<string, string>>;
