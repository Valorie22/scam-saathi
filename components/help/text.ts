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
    // Question flow
    next: "अगला: शिकायत तैयार करें",
    nextHint: "मैं एक-एक करके कुछ सवाल पूछूँगा",
    chatTitle: "क्या हुआ, बताइए",
    firstQuestion:
      "मैं आपकी शिकायत लिखने में मदद करूँगा। आराम से बताइए, क्या हुआ था? किसने आपसे संपर्क किया?",
    typeLabel: "या यहाँ लिखें",
    typePlaceholder: "जैसे: कूरियर वाले ने लिंक भेजा, मैंने 25 रुपये दिए…",
    send: "भेजें",
    thinking: "सोच रहा हूँ…",
    failed: "जवाब नहीं आ पाया। इंटरनेट देखें और फिर से भेजें। तब तक 1930 पर कॉल ज़रूर करें।",
    you: "आप",
    saathi: "साथी",
    ready: "धन्यवाद। आपकी शिकायत की सारी जानकारी मिल गई है।",
    call1930Short: "1930 पर कॉल करें",
    // Complaint summary
    summaryTitle: "आपकी शिकायत",
    summaryMaking: "आपकी शिकायत लिख रहा हूँ…",
    summaryIntro:
      "1930 पर कॉल करके इसे पढ़कर सुनाएँ, या cybercrime.gov.in पर शिकायत में चिपकाएँ।",
    summaryFailed: "शिकायत नहीं बन पाई। फिर से कोशिश करें।",
    retry: "फिर से कोशिश करें",
    readAloud: "पढ़कर सुनाएँ",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया ✓",
    whatsapp: "WhatsApp पर भेजें",
    whatsappHint: "परिवार के किसी सदस्य को भेजें जो मदद कर सके",
    shareHeading: "साइबर धोखाधड़ी की शिकायत",
    shareFooter: "शिकायत: 1930 पर कॉल करें या cybercrime.gov.in पर दर्ज करें।",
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
    // Question flow
    next: "Next: prepare my complaint",
    nextHint: "I'll ask a few questions, one at a time",
    chatTitle: "Tell me what happened",
    firstQuestion:
      "I'll help you write your complaint. Take your time. What happened? Who contacted you?",
    typeLabel: "Or type here",
    typePlaceholder: "For example: a courier sent a link, I paid 25 rupees…",
    send: "Send",
    thinking: "Thinking…",
    failed: "I couldn't get a reply. Check the internet and send again. Meanwhile, please call 1930.",
    you: "You",
    saathi: "Saathi",
    ready: "Thank you. I have everything needed for your complaint.",
    call1930Short: "Call 1930",
    // Complaint summary
    summaryTitle: "Your complaint",
    summaryMaking: "Writing your complaint…",
    summaryIntro:
      "Read this out when you call 1930, or paste it into your complaint on cybercrime.gov.in.",
    summaryFailed: "I couldn't write the complaint. Please try again.",
    retry: "Try again",
    readAloud: "Read it aloud",
    copy: "Copy",
    copied: "Copied ✓",
    whatsapp: "Send on WhatsApp",
    whatsappHint: "Send it to a family member who can help",
    shareHeading: "Cyber fraud complaint",
    shareFooter: "Report: call 1930 or file at cybercrime.gov.in.",
  },
} satisfies Record<Lang, Record<string, string | string[]>>;
