// The language around the messages, a screen at a time. An entry is a name, what it means, and the dots and dashes
// if it is one sound of its own. shown pages write out every code.
export const pages = [
  { title: "Q codes 1/2", intro: "Three letters for a phrase. QRS? asks: should I slow down? Tap any to hear it.", entries: [
    ["QRS", "Slow down"],
    ["QRQ", "Speed up"],
    ["QRL?", "Is this frequency in use?"],
    ["QSL", "I confirm I received it"],
    ["QTH", "My location is"],
  ] },
  { title: "Q codes 2/2", intro: "", entries: [
    ["QRZ?", "Who is calling me?"],
    ["QRM", "I'm getting interference"],
    ["QRN", "I'm getting static"],
    ["QSB", "Your signal is fading"],
    ["QSY", "Change frequency"],
    ["QRT", "I'm shutting down"],
  ] },
  { title: "Procedure signals 1/2", shown: true, intro: "Letters run together with no gap, so they sound like one. Tap any to hear it.", entries: [
    ["AS", "Wait", ".-..."],
    ["BT", "Pause, or new thought", "-...-"],
    ["AR", "End of message", ".-.-."],
    ["SK", "End of contact", "...-.-"],
  ] },
  { title: "Procedure signals 2/2", shown: true, intro: "", entries: [
    ["KN", "Go ahead, but only the station I named", "-.--."],
    ["BK", "Break: quick back-and-forth", "-...-.-"],
    ["SOS", "Distress", "...---..."],
    ["8 dots", "Mistake: ignore that", "........"],
  ] },
  { title: "Abbreviations 1/2", shown: true, intro: "Shorthand, a bit like texting. Tap any to hear it.", entries: [
    ["CQ", "Calling anyone"],
    ["DE", "From, as in CQ DE W1AW"],
    ["K", "Go ahead, your turn"],
    ["R", "Received"],
    ["AGN", "Repeat that (or just ?)"],
    ["PSE", "Please, as in PSE QRS"],
  ] },
  { title: "Abbreviations 2/2", shown: true, intro: "", entries: [
    ["UR", "Your, or you are"],
    ["RST", "Signal report: 5NN is best"],
    ["TU", "Thanks (also TNX)"],
    ["ES", "And"],
    ["OM", "Old man: any operator"],
    ["HI", "Laughter, as in HI HI"],
    ["73", "Best regards"],
  ] },
];
/** Each letter's code. */
export const codes = ([name, , marks], code) => marks ? [marks] : [...name].map(code);
