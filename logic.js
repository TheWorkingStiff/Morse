// The code itself, what has been learned, the judging of sending, and the round. No page in it; tested by test.mjs.

/** Koch's order, as most trainers use it. */
export const ORDER = "KMURESNAPTLWI.JZ=FOY,VG5/Q92H38B?47C1D60X";

const codes = Object.fromEntries(("A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- " +
  "N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. " +
  "0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----. " +
  "..-.-.- ,--..-- ?..--.. /-..-. =-...-").split(" ").map(s => [s[0], s.slice(1)]));

export const code = c => codes[c];
/** The letter for a run of dots and dashes, or undefined if there is none. */
export const letter = marks => Object.keys(codes).find(c => codes[c] === marks);
/** Milliseconds in one dot. */
export const dot = wpm => 1200 / wpm;
/** Milliseconds between letters, when each goes at wpm but the whole only at overall: the ARRL's Farnsworth formula. */
export const gap = (wpm, overall) =>
  overall >= wpm ? 3 * dot(wpm) : 3 * (60000 / overall - 37200 / wpm) / 19;

/** Text as milliseconds, by turns silent and sounding, starting with silence. */
export const timeline = (text, ...how) => line([...text].map(c => c === " " ? "" : code(c)), ...how);
/** The same for codes, each a run of dots and dashes with no letter gap in it. An empty one is the space between words. */
export function line(codes, wpm, overall, lead) {
  const unit = dot(wpm), out = [lead];
  codes.forEach((marks, i) => {
    if (!marks) return;
    if (i > 0) out.push(Math.floor(gap(wpm, overall) * (codes[i - 1] ? 1 : 7 / 3)));
    [...marks].forEach((mark, j) => {
      if (j > 0) out.push(Math.floor(unit));
      out.push(Math.floor(mark === "-" ? 3 * unit : unit));
    });
  });
  return out;
}

const count = (s, b) => [...s].filter(x => x === b).length;
const clamp = (n, from, to) => Math.min(to, Math.max(from, n));
/** One of the pool, each as likely as its weight. */
export function choose(pool, weights, random) {
  let at = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) if ((at -= weights[i]) < 0) return pool[i];
  return pool[pool.length - 1];
}
const WINDOW = 20, NEEDED = 18;

export class Progress {
  constructor({ known = 2, met = 0, recent = "", heard = {}, sent = {} } = {}) {
    Object.assign(this, { known: clamp(known, 2, ORDER.length), met, recent, heard, sent });
  }
  get letters() { return ORDER.slice(0, this.known); }
  /** The next letter that has not been introduced yet, or null. */
  get unmet() { return this.met < this.known ? ORDER[this.met] : null; }
  get right() { return count(this.recent, "1"); }

  hear(c, ok) { this.#note(this.heard, c, ok); this.recent = (this.recent + (ok ? 1 : 0)).slice(-WINDOW); }
  send(c, ok) { this.#note(this.sent, c, ok); }
  #note(map, c, ok) { map[c] = ((map[c] ?? "") + (ok ? 1 : 0)).slice(-8); }

  /** Whether it is time for a new letter: 9 of 10 right lately, the newest letter included. */
  get ready() {
    const newest = this.heard[ORDER[this.known - 1]] ?? "";
    return this.known < ORDER.length && this.recent.length === WINDOW && this.right >= NEEDED &&
      newest.length >= 4 && count(newest.slice(-5), "0") <= 1;
  }
  grow() { this.play(this.known + 1); }
  /** Puts the first n letters in play. */
  play(n) { this.known = clamp(n, 2, ORDER.length); this.met = Math.min(this.met, this.known); this.recent = ""; }

  /** How well a letter is recognized by ear, from its last 8 answers. */
  level(c) {
    const past = this.heard[c] ?? "", share = count(past, "1") / Math.max(past.length, 1);
    return past.length >= 6 && share >= 0.85 ? "well" : past.length >= 3 && share < 0.6 ? "poorly" : "learning";
  }
  /** Whether a letter is known well enough to be read in words. */
  able(c) { return (this.heard[c] ?? "").length >= 4 && this.level(c) !== "poorly"; }
  /** A letter to practice. New ones, and ones often missed, come up more. */
  pick(from, random = Math.random, not = null) {
    const pool = [...this.letters].filter(c => c !== not || this.known <= 2);
    return choose(pool, pool.map(c => this.need(from, c)), random);
  }
  /** How much practice a letter needs, going by from. */
  need(from, c) {
    const past = from[c] ?? "";
    return 1 + (past.length < 4 ? 1.5 : 0) + 4 * count(past, "0") / Math.max(past.length, 4);
  }
  /** One letter at first, then groups that grow with the number of letters known. */
  group(random = Math.random) {
    const k = this.known, most = k < 4 ? 1 : k < 8 ? 2 : k < 14 ? 3 : k < 24 ? 4 : 5;
    return Array.from({ length: 1 + Math.floor(random() * most) }, () => this.pick(this.heard, random)).join("");
  }
  /** Overall speed: slow at first, up to full speed once every letter is in play. */
  overall(wpm) { return 6 + Math.floor((wpm - 6) * (this.known - 2) / (ORDER.length - 2)); }
}

const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;
const units = want => sum([...want].map(m => m === "-" ? 3 : 1));

/** Judges sending. unit is the length of the sender's own dot in milliseconds, followed as it changes. */
export class Fist {
  constructor(unit = 120) { this.unit = unit; }
  /** marks are the presses and gaps the silences between them, in milliseconds. */
  judge(target, marks, gaps) {
    const want = code(target);
    // A letter with both dots and dashes shows the sender's own speed. Others have to go by the speed so far.
    if (marks.length === want.length && want.includes(".") && want.includes("-"))
      this.unit = clamp(sum(marks) / units(want), 40, 400);
    const sent = marks.map(m => m < 2 * this.unit ? "." : "-").join("");
    const right = sent === want;
    if (right) this.unit = clamp(0.7 * this.unit + 0.3 * sum(marks) / units(want), 40, 400);
    return { target, marks, gaps, code: sent, unit: this.unit, right, tip: this.#tip(want, marks, gaps, sent) };
  }
  #tip(want, marks, gaps, sent) {
    if (sent !== want) return marks.length > want.length ? "Too many presses."
      : marks.length < want.length ? "Too few presses, or too long a pause."
      : !want.includes("-") ? "Shorter presses."
      : !want.includes(".") ? "Hold it longer."
      : "The dots and dashes don't match.";
    const dots = marks.filter((_, i) => want[i] === "."), dashes = marks.filter((_, i) => want[i] === "-");
    if (dots.length && dashes.length) {
      const ratio = mean(dashes) / mean(dots);
      if (ratio < 2.4) return "Right. Make the dashes longer: three dots each.";
      if (ratio > 4.2) return "Right. Make the dashes shorter: three dots each.";
    }
    if (gaps.length && mean(gaps) > 2 * this.unit) return "Right. Leave less space between presses.";
    return "Right, and well timed.";
  }
}

/** A practice round of so many milliseconds; none if that is 0. It counts down only while it runs. */
export class Round {
  #spent = 0; #since = null; #hits = 0; #tries = 0;
  constructor(length) { this.length = length; }
  get running() { return this.#since !== null; }
  run(now) { if (!this.running && this.length > 0) this.#since = now; }
  hold(now) { this.#spent += now - (this.#since ?? now); this.#since = null; }
  left(now) { return Math.max(0, this.length - this.#spent - (now - (this.#since ?? now))); }
  over(now) { return this.length > 0 && this.left(now) === 0; }
  score(ok) { this.#tries++; if (ok) this.#hits++; }
  get result() { return "Round done." + (this.#tries ? ` ${this.#hits} of ${this.#tries} right.` : ""); }
  /** Minutes and seconds, rounded up, so that 0:00 shows only at the end. */
  face(now) { const s = Math.ceil(this.left(now) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
}
