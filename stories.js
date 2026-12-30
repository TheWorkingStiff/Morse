// The number of the Android release with the same contents.
export const version = "0.1.29";
export const app = "Teaches you Morse code by ear, and how to send it by hand. On Listen, you hear letters at full speed and tap what they were. Words and short sentences join in as you learn. On Send, you tap out each letter on a key and see how your timing compares. You start with two letters and decide when to add more. Your progress is kept in this browser only.";

// Whose ideas the trainer rests on: a name and what they did.
export const people = [
  ["Samuel Morse and Alfred Vail", "Made the original code for their telegraph in the United States. In 1844 Morse sent the first public message over it, from Washington to Vail in Baltimore."],
  ["Friedrich Gerke", "Reworked the code in Hamburg in 1848 and made it simpler and more regular. A slightly changed form of his version became International Morse, the one taught here."],
  ["Ludwig Koch", "A psychologist in Braunschweig, Germany, who studied how radio operators learn, published in 1936. He found that each letter should be learned as one whole sound, at full speed, and not from a chart of dots and dashes. You start with a couple of letters and add more as you master them. The order of letters used here is a later one that many trainers share."],
  ["Russ Farnsworth", "A blind American radio amateur, W6TTB, whose recorded course played letters fast with long pauses between them, and shortened the pauses as you improved. The idea is older than he was, but it carries his name. In this app the pauses shrink as you add letters."],
  ["PARIS", "Not a person, but the word that sets the speed. Sent with the space after it, it lasts exactly 50 dots, so 20 words a minute means PARIS 20 times."]
];

// One of these shows at the end of each round. The first five are the ones on the About page.
export const all = [
  ...people,
  ["SOS", "It never stood for \"save our souls\", or for anything else. Germany picked the pattern in 1905 because ● ● ● ▬ ▬ ▬ ● ● ● is easy to send and hard to mistake. The words were made up afterward to fit the letters."],
  ["Dot and Dash", "Thomas Edison was a telegraph operator as a teenager, and it stayed with him. He nicknamed his first two children, Marion and Thomas Jr., Dot and Dash."],
  ["A proposal by hand", "Edison said he taught Mina Miller Morse so that they could talk privately in company, by tapping on each other's hands. By his account he proposed that way too, and she tapped back yes. They married in 1886."],
  ["The newest letter", "Morse got the @ sign in 2004, so that people could send e-mail addresses. It is an A and a C run together: ● ▬ ▬ ● ▬ ●. Nobody involved could remember when the code had last gained a character."],
  ["The last cry", "When France's coast guard gave up Morse in January 1997, it signed off by calling everyone who might be listening. This, it said, was \"our last cry before our eternal silence\"."],
  ["One more SOS", "Britain's coast guard stopped listening for Morse as 1997 ended. Right at the last a real SOS came in, from a ship called the Oak, far out in the Atlantic. It was so well timed that at first it was taken for a joke."],
  ["The hit with a secret", "In 2010 the Colombian army had a pop song written for soldiers held hostage in the jungle. Hidden in the chorus was Morse, telling them that others were free and that they were next. The guards had radios too, and are said to have enjoyed the tune."],
  ["Powered by the northern lights", "In September 1859 a great solar storm pushed so much current through the telegraph wires that the operators in Boston and Portland, Maine, unhooked their batteries. They chatted for about two hours on nothing but the aurora, and Portland said it worked better than usual."],
  ["Morse 1, texting 0", "In 2005 The Tonight Show raced two radio amateurs against a champion texter and his friend. The message was about saving money on car insurance. Morse won easily, at what the operators called half their real speed."],
  ["Footprints on Mars", "The wheels of the Curiosity rover have holes that print ● ▬ ▬ ▬   ● ▬ ▬ ●   ● ▬ ● ● in the dust. That is JPL, the laboratory that built it. It is useful too: the rover checks the marks to see how far it has really gone."],
  ["The light over Hollywood", "The red light on top of the Capitol Records tower in Los Angeles has blinked the word Hollywood in Morse since 1956, with hardly a break. Samuel Morse's granddaughter Leila was the one who first switched it on."],
  ["Caught listening", "The first telegraphs drew the code on paper tape, to be read by eye. Operators soon found that they could follow the clicks by ear and ignore the tape. Some offices forbade it, until it proved faster and just as accurate. You are learning it the way they did."],
  ["73 and 88", "Telegraph operators saved time with numbers. 73 came to mean best regards, and 88 love and kisses. Radio amateurs still sign off with both. Others were more practical, such as 21, for stopping to eat."],
  ["Whodunit?", "The theme of the British detective series Inspector Morse opens by tapping out M O R S E: ▬ ▬   ▬ ▬ ▬   ● ▬ ●   ● ● ●   ●. The composer, Barrington Pheloung, called it a little in-joke."],
  ["Flying into YYZ", "The band Rush were flying into Toronto when they heard the airport's radio beacon repeating its code, YYZ. The rhythm stuck with drummer Neil Peart, and ▬ ● ▬ ▬   ▬ ● ▬ ▬   ▬ ▬ ● ● became the opening of their song of that name."],
  ["A title you can hear", "The piccolo tune of the 1970s British comedy Some Mothers Do 'Ave 'Em is the show's own title, spelled out in Morse. Only the apostrophes were left out."],
  ["CQD Binns", "In 1909 the liner Republic was rammed in fog off Nantucket. Jack Binns, her wireless operator, repaired his damaged set and kept sending from a freezing cabin until help came. More than 1,500 people were saved. It made him a celebrity, which he did not enjoy."],
  ["Beethoven sends a V", "V is ● ● ● ▬, which is also how Beethoven's Fifth Symphony begins. In the Second World War the BBC used that rhythm, for V for Victory, to open its broadcasts to occupied Europe."],
  ["Counting type", "To decide which letters should get the shortest codes, Alfred Vail went to a newspaper in Morristown, New Jersey, and counted the metal type in its cases. The printers kept the most of E, and that is why E is a single dot."],
  ["The beep in your pocket", "One of the message tones on older Nokia phones was ● ● ●   ▬ ▬   ● ● ●. That is SMS, the technical name for a text. Plenty of people heard Morse all day without knowing it."]
];

// The next story, given the ones seen so far. All of them come up before any returns.
export function next(seen, random = Math.random) {
  const every = all.map((_, i) => i);
  let left = every.filter(i => !seen.includes(i));
  if (!left.length) left = every.filter(i => i !== seen[seen.length - 1]);
  return left[Math.floor(random() * left.length)];
}

// The ones seen, with this one added, starting over when all have been shown.
export const after = (seen, now) => seen.length >= all.length ? [now] : [...seen, now];
