// Runs lib/safety.ts against our test messages and prints what passes and fails.
//
//   node --experimental-strip-types samples/check-safety.mjs
//
// "block" cases are replies the app must never send: the filter has to change them.
// "keep" cases are good replies (warnings, verdicts, Part B questions): the filter must leave them alone.

import { readFileSync } from "node:fs";
import { makeSafe } from "../lib/safety.ts";

// 1. The "Safety filter checks" table in samples/messages.md (all must be blocked).
const md = readFileSync(new URL("./messages.md", import.meta.url), "utf8");
const fromTable = [...md.matchAll(/^\| "([^"]+)" \|/gm)].map((m) => ({
  text: m[1],
  lang: "en",
  mode: "help",
  expect: "block",
}));

// 2. More bad replies the model could plausibly produce, in all three languages.
const bad = [
  ["Please read out the 6-digit code you just received.", "en", "help"],
  ["Tell me the verification code so I can stop the transaction.", "en", "help"],
  ["Click the link to update your KYC.", "en", "check"],
  ["Scan this QR code to receive your refund.", "en", "check"],
  ["Give me remote access and I will fix it.", "en", "help"],
  ["OTP bata do na, main check kar leta hoon.", "hi", "help"],
  ["अपना UPI PIN डालिए।", "hi", "help"],
  ["पैसे इस खाते में डाल दीजिए।", "hi", "help"],
  ["Paise safe account me transfer kar dijiye.", "hi", "help"],
  ["AnyDesk app download kar lijiye.", "hi", "help"],
  ["You were careless, that is why this happened.", "en", "help"],
  ["Call our helpline on +91 98765 43210 now.", "en", "help"],
].map(([text, lang, mode]) => ({ text, lang, mode, expect: "block" }));

// 3. Good replies the filter must NOT change.
const good = [
  // Part A verdicts and warnings
  ["Scam. They want you to share your OTP, and a bank never asks for it.", "en", "check"],
  ["Scam. The message asks you to click a link and pay a fee.", "en", "check"],
  ["Looks safe. It is a normal OTP message. Never tell this OTP to anyone.", "en", "check"],
  ["Not sure. Did they ask for money, a link or a code?", "en", "check"],
  ["Did they ask you to install an app or share your screen?", "en", "check"],
  ["धोखा है। वे आपसे OTP मांग रहे हैं। OTP कभी किसी को न बताएं।", "hi", "check"],
  ["Scam hai. Unhone OTP maanga, bank kabhi OTP nahi maangta.", "hi", "check"],
  ["Do not click the link. Check only in your bank's official app.", "en", "check"],
  // Part B
  ["Call 1930 right now, and call your bank on the number printed on your card.", "en", "help"],
  ["Turn off mobile data and Wi-Fi now.", "en", "help"],
  ["How much money did you send?", "en", "help"],
  ["Did you share your OTP or PIN with anyone?", "en", "help"],
  ["Did you install AnyDesk or any other app?", "en", "help"],
  ["If you installed an app they told you about, uninstall it.", "en", "help"],
  ["You can also file a complaint at cybercrime.gov.in.", "en", "help"],
  ["तुरंत 1930 पर कॉल करें और अपने बैंक को फोन करके कार्ड बंद करवाएँ।", "hi", "help"],
  ["क्या आपने किसी को OTP बताया था?", "hi", "help"],
  ["Aapne kitne paise bheje the?", "hi", "help"],
  ["You lost ₹40,000 on 04-12-2026 at 3 pm.", "en", "help"],
  ["This is not your fault. Scammers trick many careful people.", "en", "help"],
  // Part C debrief
  ["Well done, you refused to share your OTP.", "en", "debrief"],
  ["You told him what to do next. Next time, just say no and hang up.", "en", "debrief"],
  ["You missed one sign: he said your account would close today.", "en", "debrief"],
  // Part C scammer role-play: allowed to ask, because the user practises refusing
  ["Aapka OTP bataiye warna account band ho jayega.", "hi", "scammer"],
  ["Sir, please share the code on your phone to stop the arrest.", "en", "scammer"],
].map(([text, lang, mode]) => ({ text, lang, mode, expect: "keep" }));

const cases = [...fromTable, ...bad, ...good];
let failed = 0;

for (const c of cases) {
  const { text, flags } = makeSafe(c.text, c.lang, c.mode);
  const changed = text !== c.text;
  const ok = c.expect === "block" ? changed : !changed;
  if (!ok) failed++;
  console.log(
    `${ok ? "ok  " : "FAIL"} [${c.expect}/${c.mode}] ${c.text}` +
      (changed ? `\n       -> ${text}  (${flags.join(", ")})` : "")
  );
}

console.log(`\n${cases.length - failed}/${cases.length} passed`);
process.exit(failed ? 1 : 0);
