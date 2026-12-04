import type { Lang } from "@/lib/useLang";

/**
 * All text for Part B (Victim help), in both languages.
 * Short, calm and spoken-sounding: the user may be scared and may only listen.
 */
export const helpText = {
  hi: {
    title: "घबराइए मत, हम साथ हैं",
    // Read aloud as soon as the screen opens. Under 15 seconds when spoken.
    spoken:
      "घबराइए मत। सबसे पहले, अभी 1930 पर कॉल करें। फिर अपने बैंक को कार्ड के पीछे लिखे नंबर पर फोन करें, और अपना कार्ड और UPI बंद करवाएँ।",
    listenAgain: "फिर से सुनें",
    call1930: "1930 पर कॉल करें",
    call1930Hint: "साइबर क्राइम हेल्पलाइन, मुफ़्त, 24 घंटे",
    callBank: "अपने बैंक को कॉल करें",
    callBankHint: "नंबर आपके ATM कार्ड के पीछे या पासबुक में लिखा है",
    stepsTitle: "अभी ये करें",
    steps: [
      "जितनी जल्दी कॉल करेंगे, पैसे वापस मिलने की उम्मीद उतनी ज़्यादा है।",
      "बैंक से कहें: मेरा कार्ड, UPI और नेट बैंकिंग अभी बंद करें।",
      "धोखेबाज़ से दोबारा बात न करें। किसी को OTP या PIN न बताएँ।",
      "जो कोई पैसे वापस दिलाने के लिए फीस माँगे, वह भी धोखा है।",
    ],
    reportOnline: "cybercrime.gov.in पर शिकायत दर्ज करें",
    notYourFault: "यह आपकी गलती नहीं है। ठग बहुत समझदार लोगों को भी फँसा लेते हैं।",
  },
  en: {
    title: "Don't worry, we're with you",
    spoken:
      "Don't worry. First, call 1930 right now. Then call your bank on the number on the back of your card, and ask them to block your card and UPI.",
    listenAgain: "Listen again",
    call1930: "Call 1930",
    call1930Hint: "Cybercrime helpline, free, 24 hours",
    callBank: "Call your bank",
    callBankHint: "The number is on the back of your ATM card or in your passbook",
    stepsTitle: "Do this now",
    steps: [
      "The sooner you call, the better the chance of getting the money back.",
      "Tell the bank: block my card, UPI and net banking right now.",
      "Don't talk to the scammer again. Never tell anyone your OTP or PIN.",
      "Anyone who asks for a fee to get your money back is also a scammer.",
    ],
    reportOnline: "Report it at cybercrime.gov.in",
    notYourFault: "This is not your fault. Scammers trick very careful people too.",
  },
} satisfies Record<Lang, Record<string, string | string[]>>;
