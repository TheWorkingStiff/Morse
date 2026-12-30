// The language around the messages, a page for each kind. An entry is a name, what it means, and the dots and dashes
// if it is one sound of its own.
export const pages = [
  { title: "Q codes", intro: "Three letters for a phrase. QRS? asks: should I slow down? Tap any to hear it.", entries: [
    ["QRS", "Slow down. It's always fine to ask, and good operators will slow to your speed. PSE QRS is the polite form."],
    ["QRQ", "Speed up."],
    ["QSL", "I confirm I received it."],
    ["QTH", "My location is. A place follows: QTH BOSTON."],
    ["QRZ?", "Who is calling me? For when you noticed a call but missed who it was."],
    ["QRT", "I'm stopping, and signing off."],
  ] },
  { title: "Procedure signals", intro: "Letters run together with no gap, so they sound like one. Tap any to hear it.", entries: [
    ["AS", "Wait a moment. I'll be back.", ".-..."],
    ["BT", "A pause, or a new thought, much like a new paragraph. Operators also send it while they think. It's the same as =.", "-...-"],
    ["AR", "End of this message. The conversation may go on.", ".-.-."],
    ["SK", "End of the conversation. I have nothing more to send.", "...-.-"],
    ["KN", "Go ahead, but only the person I named. Everyone else, please don't answer.", "-.--."],
    ["BK", "Break: over to you at once, without saying who is calling whom. It makes for quick back-and-forth.", "-...-.-"],
    ["SOS", "Distress: lives are in danger. Never send it for practice where someone could take it for real.", "...---..."],
    ["8 dots", "I made a mistake. Ignore the last word, and I'll send it again.", "........"],
  ] },
  { title: "Abbreviations", intro: "Shorthand, a bit like texting. Tap any to hear it.", entries: [
    ["CQ", "Calling anyone who gets this. It's usually sent a few times: CQ CQ CQ."],
    ["DE", "From. It comes before your own name or call sign: CQ DE SHANNON."],
    ["K", "Go ahead, your turn. Anyone may answer."],
    ["R", "Received, all of it. It doesn't mean yes."],
    ["AGN", "Again: please repeat that. A ? alone means the same."],
    ["PSE", "Please, as in PSE QRS: please slow down."],
    ["UR", "Your, or you are, as in UR QTH: your location."],
    ["TU", "Thank you. TNX, for thanks, is common too."],
    ["ES", "And. It's left over from the old American code, where & sounded like E and S."],
    ["OM", "Old man: a friendly name for any operator, whatever their age."],
    ["HI", "Laughter, sent as HI HI, like ha ha."],
    ["73", "Best regards. A friendly goodbye near the end of a conversation."],
  ] },
  { title: "On the radio", intro: "These only make sense on the radio, where most Morse is sent today. Tap any to hear it.", entries: [
    ["QRL?", "Is this frequency in use? Send it and listen before you call. If anyone answers, move elsewhere."],
    ["QSY", "Change to another frequency."],
    ["QRM", "I'm getting interference from other stations."],
    ["QRN", "I'm getting static, as from a thunderstorm."],
    ["QSB", "Your signal is fading in and out."],
    ["RST", "Signal report: readability, strength and tone, a digit for each. The best is 599, often sent as 5NN, because N is a quicker way to send 9."],
  ] },
];
/** Each letter's code. */
export const codes = ([name, , marks], code) => marks ? [marks] : [...name].map(code);
