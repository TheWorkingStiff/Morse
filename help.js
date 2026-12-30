// The language around the messages: one screen for each kind. An entry is a name, what it means, and any dots and dashes.
export const pages = [
  { title: "Q codes", intro: "Three letters that stand for a whole phrase. A ? makes it a question: QRS? asks “Should I slow down?”", entries: [
    ["QRS", "Slow down"],
    ["QRQ", "Speed up"],
    ["QRL?", "Is this frequency in use?"],
    ["QSL", "I confirm I received it"],
    ["QRM", "I'm getting interference"],
  ] },
  { title: "Procedure signals", intro: "Two letters run together with no gap, so they sound like one.", entries: [
    ["AS", "Wait", ".-..."],
    ["BT", "Pause, or new thought", "-...-"],
    ["AR", "End of message", ".-.-."],
    ["SK", "End of contact", "...-.-"],
    ["Eight dots", "Mistake: ignore that", "........"],
  ] },
  { title: "Abbreviations", intro: "Shorthand, a bit like texting.", entries: [
    ["AGN", "Repeat that (or just ?)"],
    ["PSE", "Please, as in PSE QRS"],
    ["R", "Received"],
    ["K", "Go ahead, your turn"],
    ["CQ", "Calling anyone"],
    ["73", "Best regards"],
  ] },
];
