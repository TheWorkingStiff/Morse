import { ORDER, code, letter, line, Progress, Fist, Round } from "./logic.js";
import * as Stories from "./stories.js";
import * as Words from "./words.js";
import { pages as HELP, codes } from "./help.js";

const $ = (s, from = document) => from.querySelector(s);
const now = () => performance.now();
const make = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };

// ---- Settings and progress, kept in this browser

const SAVED = "morse-trainer";
const canFeel = "vibrate" in navigator && matchMedia("(pointer: coarse)").matches;
const OUTS = { sound: "Sound", ...(canFeel && { both: "Sound and vibration", feel: "Vibration only" }) };
let saved = {};
try { saved = JSON.parse(localStorage.getItem(SAVED)) ?? {}; } catch { /* private window, or damaged: start fresh */ }
const set = { wpm: 20, tone: 600, listenRound: 5, sendRound: 5, out: "both", stories: [], ...saved.set };
if (!(set.out in OUTS)) set.out = canFeel ? "both" : "sound";
const p = new Progress(saved.progress), fist = new Fist(saved.unit);
const sounds = () => set.out !== "feel", feels = () => set.out !== "sound";

function save() {
  const { known, met, recent, heard, sent } = p;
  try { localStorage.setItem(SAVED, JSON.stringify({ set, unit: fist.unit, progress: { known, met, recent, heard, sent } })); } catch { /* goes on unsaved */ }
}

// ---- Sound and vibration

const LOUD = 0.6, FADE = 0.005; // each mark fades in and out over 5 ms, so that it doesn't click
let ctx = null, playing = null, keyTone = null;

function audio() {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* only iPhones have it: sounds with the ringer off */ }
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  return ctx;
}

function voice() {
  const c = audio(), osc = c.createOscillator(), gain = c.createGain();
  osc.frequency.value = set.tone; gain.gain.value = 0;
  osc.connect(gain).connect(c.destination); osc.start();
  return { osc, gain: gain.gain, level: 0 };
}

function fade(v, to) {
  const t = ctx.currentTime, from = v === keyTone ? v.level : v.gain.value; // Firefox doesn't report a ramp's value
  v.level = to; v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(from, t); v.gain.linearRampToValueAtTime(to, t + FADE);
}

/** Plays code. A new one cuts off the last. */
const play = (text, ...how) => playCodes([...text].map(code), ...how);
function playCodes(all, overall, lead = 60, out = set.out) {
  hush();
  const times = line(all, set.wpm, overall, lead);
  if (out !== "sound") navigator.vibrate?.([0, ...times]); // vibration starts with a mark, the times with a silence
  if (out === "feel") return;
  const v = playing = voice();
  let t = ctx.currentTime;
  times.forEach((ms, i) => {
    const end = t + ms / 1000;
    if (i % 2) {
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(LOUD, t + FADE);
      v.gain.setValueAtTime(LOUD, end - FADE); v.gain.linearRampToValueAtTime(0, end);
    }
    t = end;
  });
  v.osc.stop(t + 0.05);
}

function hush() {
  if (canFeel && feels()) navigator.vibrate(0);
  if (playing) { fade(playing, 0); playing.osc.stop(ctx.currentTime + 0.02); playing = null; }
}

// ---- What the two pages share

const drawn = marks => [...marks].map(m => m === "-" ? "▬" : "●").join("\u00A0"), said = marks => [...marks].map(m => m === "-" ? "dash" : "dot").join(" ");
const APART = " \u00A0 \u00A0", symbols = text => [...text].map(c => drawn(code(c))).join(APART), spoken = text => [...text].map(c => said(code(c))).join(", ");

function reveal(e, text) {
  e.textContent = symbols(text); e.classList.toggle("long", text.length > 1);
  if (text) e.setAttribute("aria-label", spoken(text)); else e.removeAttribute("aria-label");
}

/** The small countdown in the corner of a page. ended runs once, when the time is up. */
class Clock {
  round = new Round(0);
  constructor(view, setting, ended) { Object.assign(this, { view, setting, ended }); }
  // set.seconds is only for tests, to keep their rounds short.
  get length() { return set[this.setting] && (set.seconds ?? set[this.setting] * 60) * 1000; }
  get over() { return this.round.over(now()); }
  reset() { clearInterval(this.timer); this.round = new Round(this.length); this.show(); }
  /** Starts afresh if the setting was changed. */
  check() { if (this.round.length !== this.length) this.reset(); else this.show(); }
  run() {
    if (this.round.running || this.over || !this.length) return;
    this.round.run(now());
    this.timer = setInterval(() => { this.show(); if (this.over) { this.hold(); this.ended(); } }, 200);
  }
  hold() { clearInterval(this.timer); this.round.hold(now()); this.show(); }
  show() { this.view.hidden = !this.round.length; this.view.textContent = this.round.face(now()); }
}

/** Three flashes, two a second. Faster ones can be harmful to some people. */
let dark = 0, flashes = [], reward = 0;
function flash() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  dark = now() + 1500;
  flashes = [0, 1, 2, 3, 4, 5].map(n => setTimeout(() => { $("#light").hidden = n % 2 === 1; }, n * 250));
}

/** A story to end the round with, as soon as the flashing is over. */
function story(result) {
  clearTimeout(reward);
  reward = setTimeout(() => {
    if ($("#box").open) return story(result); // the settings are open: wait until they close
    const n = Stories.next(set.stories), [name, what] = Stories.all[n];
    set.stories = Stories.after(set.stories, n); save();
    dialog(result, [make("h3", { textContent: name }), make("p", { textContent: what })], { Done() {} });
  }, Math.max($("#box").open ? 500 : 0, dark - now()));
}

function dialog(title, body, ends) {
  const box = $("#box");
  $("h2", box).textContent = title;
  $(".body", box).replaceChildren(...body);
  let chosen = null;
  $(".ends", box).replaceChildren(...Object.entries(ends).map(([label, then]) =>
    make("button", { textContent: label, onclick() { chosen = then; box.close(); } })));
  // Escape or Back counts as Done, the last button.
  box.onclose = () => (chosen ?? Object.values(ends).at(-1))();
  box.showModal(); $(".body", box).scrollTop = 0;
}

// ---- Listen: hears code and taps what it was

/**
 * The dots and dashes show whenever a letter is heard, except while a question is open:
 * they would give the answer to the eye instead of the ear.
 */
const listen = {
  view: $("#listen"), big: $("#listen .big"), pattern: $("#listen .pattern"), note: $("#listen .note"),
  asked: "", typed: "", resting: true, action() {},
  /** The latest words, so that none returns too soon. */
  recent: [],
  get words() { return !!set.words && p.known >= Words.FROM; },
  /** False until the answer counts. The last letter can still be taken back for a moment. */
  graded: false,
  // An open question may still be answered after the flash; then the round ends.
  clock: new Clock($("#listen .clock"), "listenRound", flash),

  stop() {
    this.clock.hold(); clearTimeout(this.go); clearTimeout(this.grading);
    this.graded = false; this.typed = this.asked = ""; hush();
  },
  /** Silent until the user is ready. */
  start() {
    this.lay(); this.state(); this.big.textContent = ""; reveal(this.pattern, ""); this.clock.check();
    if (this.clock.over) {
      const { result } = this.clock.round;
      this.note.textContent = result + "\nStart begins another."; story(result); this.clock.reset();
    } else this.note.textContent = "Tap a letter to hear it.\n" + (this.words ? "Start plays words." : "Start begins the quiz.");
    this.buttons(false, "Start", () => this.ask());
    // Only the user brings in new letters.
    this.resting = true; $("#kinds").hidden = false;
    $("#letters").setAttribute("aria-pressed", !this.words); $("#words").setAttribute("aria-pressed", this.words);
    $("#again").textContent = "Add a letter"; $("#again").hidden = p.unmet !== null || p.known >= ORDER.length;
  },
  /** Letters or words. A change begins a new round. */
  kind(words) {
    if (words && p.known < Words.FROM) { this.note.textContent = `Words start at ${Words.FROM} letters.\nYou have ${p.known} now.`; return; }
    if (words !== this.words) this.clock.reset();
    set.words = words; save(); this.stop(); this.start();
  },
  add() { p.grow(); save(); this.ask(); },
  buttons(replay, label, then, quiet = false) {
    this.action = then; this.resting = false; $("#kinds").hidden = true;
    $("#again").textContent = "Play again"; $("#again").hidden = !replay;
    $("#next").textContent = label; $("#next").classList.toggle("main", !quiet);
  },
  ask() {
    if (this.clock.over) { this.stop(); return this.start(); }
    this.clock.run(); this.lay(); this.state();
    if (p.unmet) return this.meet();
    this.asked = this.words ? Words.pick(p, this.recent) : p.group(); this.typed = ""; this.graded = false;
    if (this.words) this.recent = [...this.recent, this.asked].slice(-10);
    this.show(); reveal(this.pattern, "");
    this.note.textContent = this.words ? "Which word?" : this.asked.length === 1 ? "Which letter?" : `Which ${this.asked.length} letters?`;
    this.buttons(true, "Pause", () => { this.stop(); this.start(); }, true);
    play(this.asked, p.overall(set.wpm), 350);
  },
  meet() {
    this.asked = ""; this.note.textContent = "New letter. This is how it sounds.";
    this.buttons(true, "Got it", () => { p.met++; save(); this.ask(); });
    this.replay();
  },
  replay() {
    if (this.asked) { if (this.graded) this.answer(); play(this.asked, p.overall(set.wpm)); }
    else if (p.unmet) { this.letter(p.unmet); play(p.unmet.repeat(3), 8, 250); }
  },
  write(text, color, n = 1) { this.big.textContent = text; this.big.className = `big ${color}${n > 6 ? " longest" : n > 5 ? " longer" : n > 3 ? " long" : ""}`; },
  letter(c) { this.write(c, "lamp"); reveal(this.pattern, c); },
  answer() {
    this.write([...this.asked].join(" "), this.typed === this.asked ? "well" : "poorly", this.asked.length);
    reveal(this.pattern, this.asked);
  },
  tap(c) {
    if (this.graded && this.typed === this.asked) return; // the next question is about to come
    if (!this.asked || this.graded) { this.letter(c); return play(c, set.wpm); }
    if (this.typed.length === this.asked.length) return;
    this.typed += c; this.show();
    if (this.typed.length === this.asked.length) this.grading = setTimeout(() => this.grade(), 700);
  },
  back() {
    if (this.graded || !this.typed) return;
    clearTimeout(this.grading); this.typed = this.typed.slice(0, -1); this.show();
  },
  grade() {
    this.graded = true;
    // The end of a word can be guessed, so a word says nothing about its letters. It counts as one answer.
    if (this.words) this.clock.round.score(this.typed === this.asked);
    else [...this.asked].forEach((c, i) => { const ok = this.typed[i] === c; p.hear(c, ok); this.clock.round.score(ok); });
    save(); this.state(); this.lay(); this.answer();
    if (this.typed === this.asked) {
      this.note.textContent = "Right"; this.go = setTimeout(() => this.ask(), 1100);
    } else {
      this.note.textContent = `You tapped ${[...this.typed].join(" ")}. Listen once more.`;
      this.buttons(true, "Next", () => this.ask());
      play(this.asked, p.overall(set.wpm), 500);
    }
  },
  show() { this.write([...this.asked].map((_, i) => this.typed[i] ?? "·").join(" "), "", this.asked.length); this.lay(); },
  state() {
    const n = p.recent.length;
    $("#status").textContent = this.words ? `Words from ${p.known} letters` : p.known === ORDER.length ? `All ${p.known} letters in play`
      : !n ? `${p.known} letters`
      : p.ready ? `${p.right} of the last 20 right. Ready for another letter? Pause to add one.`
      : n < 20 ? `${p.known} letters. ${p.right} right of ${n}` : `${p.known} letters. ${p.right} of the last 20 right`;
  },
  /** A keyboard, always whole, so that no letter ever moves. The ones not in play are dimmed. */
  lay() {
    const keys = $("#keys");
    if (!keys.children.length) for (const row of ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM", ".,?/="]) {
      const line = make("div", {}, ...[...row].map(c => {
        const b = make("button", { textContent: c, onclick: () => this.tap(c) }); b.dataset.c = c; return b;
      }));
      if (row.includes("Z")) { // as on a phone, with as much space on the other side to keep the letters centered
        line.prepend(make("span", { className: "space" }));
        this.erase = make("button", { className: "erase", textContent: "⌫", onclick: () => this.back() });
        this.erase.setAttribute("aria-label", "Backspace"); line.append(this.erase);
      }
      keys.append(line);
    }
    for (const b of keys.querySelectorAll("[data-c]")) {
      b.disabled = !p.letters.includes(b.dataset.c); b.className = b.disabled ? "" : p.level(b.dataset.c);
    }
    this.erase.disabled = !this.typed || this.graded;
  },
};
$("#next").onclick = () => listen.action();
$("#letters").onclick = () => listen.kind(false);
$("#words").onclick = () => listen.kind(true);
$("#again").onclick = () => listen.resting ? listen.add() : listen.replay();

// ---- Send: shows a letter, to be sent by tapping the key

const send = {
  view: $("#send"), big: $("#send .big"), pattern: $("#send .pattern"), tip: $("#tip"), key: $("#key"),
  want: "K", first: true, marks: [], gaps: [], pressed: null, released: 0, deaf: 0,
  clock: new Clock($("#send .clock"), "sendRound", () => { flash(); if (!send.marks.length && send.pressed === null) send.finish(); }),

  start() {
    if (sounds()) keyTone = voice();
    this.tip.textContent = "Short press for a dot, three times as long for a dash. Any speed will do.";
    this.draw(null); this.clock.check();
    if (this.clock.over) this.finish();
    this.choose();
  },
  /** The result stays until the next press, which begins a new round. */
  finish() {
    const { result } = this.clock.round;
    this.tip.textContent = result + "\nThe next press begins another."; story(result); this.clock.reset();
    this.deaf = now() + 1500;
  },
  stop() {
    this.clock.hold(); this.clear(); this.pressed = null; hush(); this.key.classList.remove("down");
    if (keyTone) { fade(keyTone, 0); keyTone.osc.stop(ctx.currentTime + 0.02); keyTone = null; }
  },
  clear() { clearTimeout(this.end); this.marks = []; this.gaps = []; },
  choose() {
    this.want = p.pick(p.sent, Math.random, this.want); this.first = true;
    this.big.textContent = this.want;
    // The pattern shows until the letter has been sent well once, and after a miss.
    reveal(this.pattern, (p.sent[this.want] ?? "").includes("1") ? "" : this.want);
  },
  // No vibration on this page, unless sound is off altogether.
  hear() { this.clear(); play(this.want, set.wpm, 60, sounds() ? "sound" : "feel"); },

  down(at) {
    if (at < this.deaf || this.pressed !== null) return;
    if (!this.clock.over) this.clock.run();
    clearTimeout(this.end); hush();
    if (this.marks.length) this.gaps.push(at - this.released); else { this.tip.textContent = ""; this.draw(null); }
    this.pressed = at; this.key.classList.add("down");
    if (keyTone) { audio(); fade(keyTone, LOUD); }
  },
  up(at) {
    if (this.pressed === null) return;
    if (keyTone) fade(keyTone, 0);
    this.key.classList.remove("down");
    this.marks.push(at - this.pressed); this.released = at; this.pressed = null;
    // Waits longer while more presses are still expected.
    const more = this.marks.length < code(this.want).length;
    this.end = setTimeout(() => this.judge(), more ? Math.max(1000, 6 * fist.unit) : Math.max(450, 3.5 * fist.unit));
  },
  judge() {
    const r = fist.judge(this.want, this.marks, this.gaps);
    this.clear();
    if (this.first) { p.send(this.want, r.right); this.clock.round.score(r.right); }
    save(); this.draw(r);
    const other = r.right ? null : letter(r.code);
    this.tip.textContent = `${this.want}: ${r.tip}` + (other ? `\nThat was ${other}. Try again.` : r.right ? "" : "\nTry again.");
    if (r.right) this.choose(); else { this.first = false; reveal(this.pattern, this.want); }
    if (this.clock.over) this.finish();
  },
  /** The sender's own marks above the ones to aim for, on the same scale. */
  draw(r) {
    const c = $("#timing"), wide = c.clientWidth, tall = c.clientHeight, sharp = devicePixelRatio || 1, g = c.getContext("2d");
    c.width = wide * sharp; c.height = tall * sharp; this.drawn = r;
    if (!r) return;
    g.scale(sharp, sharp); g.textBaseline = "middle"; g.font = "14px Roboto, system-ui, sans-serif";
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n), sum = a => a.reduce((x, y) => x + y, 0);
    const want = [...code(r.target)].map(m => m === "-" ? 3 * r.unit : r.unit), even = Array(want.length - 1).fill(r.unit);
    const left = g.measureText("Goal").width + 14;
    const scale = (wide - left) / Math.max(sum(r.marks) + sum(r.gaps), sum(want) + sum(even), 13 * r.unit);
    const row = (name, marks, gaps, y, color) => {
      g.fillStyle = css("--soft"); g.fillText(name, 0, y); g.fillStyle = color;
      let x = left;
      marks.forEach((m, i) => { g.fillRect(x, y - 8, m * scale, 16); x += (m + (gaps[i] ?? 0)) * scale; });
    };
    row("You", r.marks, r.gaps, tall * 0.28, css(r.right ? "--well" : "--poorly"));
    row("Goal", want, even, tall * 0.72, css("--soft"));
  },
};
$("#hear").onclick = () => send.hear();
let finger = null;
send.key.addEventListener("pointerdown", e => {
  if (finger !== null || e.button) return;
  finger = e.pointerId; send.key.setPointerCapture(finger); send.down(e.timeStamp);
});
for (const kind of ["pointerup", "pointercancel"]) send.key.addEventListener(kind, e => {
  if (e.pointerId === finger) { finger = null; send.up(e.timeStamp); }
});
send.key.oncontextmenu = e => e.preventDefault();

// ---- The frame around them

let page = listen;
function show(to) {
  listen.stop(); send.stop(); page = to;
  for (const [button, its] of [["#toListen", listen], ["#toSend", send]]) {
    $(button).setAttribute("aria-pressed", its === to); its.view.hidden = its !== to;
  }
  to.start(); fit();
}

/** Shrinks the page until all of it shows. */
function fit() {
  const root = document.documentElement, tip = send.tip;
  tip.style.minHeight = "";
  // Room for the longest tips is kept, so that the key never moves under a finger.
  const { textContent } = tip, high = ["Short press for a dot, three times as long for a dash. Any speed will do.",
    "W: Too few presses, or too long a pause.\nThat was W. Try again."].map(t => { tip.textContent = t; return tip.offsetHeight; });
  tip.textContent = textContent; tip.style.minHeight = page === send ? Math.max(...high) + "px" : "";
  for (let n = 1; n > 0.4; n -= 0.05) {
    root.style.setProperty("--fit", n);
    if (root.scrollHeight <= root.clientHeight) break;
  }
  if (page === send) send.draw(send.drawn);
}
$("#toListen").onclick = () => show(listen);
$("#toSend").onclick = () => show(send);
$("#toMenu").onclick = menu;

function menu() {
  listen.stop(); send.stop();
  let chosen = () => show(page);
  const pick = (label, then) => make("button", { className: "pick", textContent: label, onclick() { chosen = then; $("#box").close(); } });
  dialog("Menu", [
    pick("Settings", settings),
    make("div", { className: "group", textContent: "Help" }),
    ...HELP.map(h => pick(h.title, () => help(h))),
    pick("About", about),
  ], { Close: () => chosen() });
}

/** One page of help. A tap on an entry plays it. Done goes back to the menu, as in About. */
function help({ title, intro, entries }) {
  dialog(title, [make("p", { className: "intro", textContent: intro }), ...entries.map(entry => {
    const [name, what] = entry, all = codes(entry, code), head = make("b", { textContent: name });
    const view = make("span", { className: all.length > 2 ? "below" : "", textContent: all.map(drawn).join(APART) });
    view.setAttribute("role", "img"); view.setAttribute("aria-label", all.map(said).join(", ")); head.append(" ", view);
    return make("button", { className: "entry", onclick() { playCodes(all, p.overall(set.wpm)); } }, head, what);
  })], { Done: menu });
}

function about() {
  const entry = ([name, what]) => [make("h3", { textContent: name }), make("p", { textContent: what })];
  dialog("About", [...entry(["Morse trainer", Stories.app]), make("p", { className: "fine", textContent: `Version ${Stories.version}` }),
    make("h2", { textContent: "About Morse code" }), ...Stories.people.flatMap(entry)], { Done: menu });
}

function settings() {
  listen.stop(); send.stop();
  const minutes = n => n === 0 ? "no clock" : n === 1 ? "1 minute" : `${n} minutes`;
  const step = (from, to, by, at, label, then, heard = false) => {
    const name = make("span", { textContent: label(at) });
    const button = (sign, what, d) => {
      const b = make("button", { textContent: sign, onclick() {
        const next = Math.min(to, Math.max(from, at + d));
        if (next === at) return;
        at = next; name.textContent = label(at); then(at); save(); if (heard) play("K", set.wpm);
      } });
      b.setAttribute("aria-label", what); return b;
    };
    return make("div", { className: "step" }, name, button("−", "Less", -by), button("+", "More", by));
  };
  const outs = Object.entries(OUTS).map(([id, label]) => make("label", { className: "radio" },
    make("input", { type: "radio", name: "out", checked: set.out === id, onchange() { hush(); set.out = id; save(); play("K", set.wpm); } }), label));
  dialog("Settings", [
    ...(outs.length > 1 ? [make("div", { textContent: "Play code as" }), ...outs] : []),
    step(15, 30, 1, set.wpm, n => `Speed: ${n} words a minute`, n => { set.wpm = n; }, true),
    step(400, 900, 50, set.tone, n => `Pitch: ${n} Hz`, n => { set.tone = n; }, true),
    step(2, ORDER.length, 1, p.known, n => `Letters in play: ${n} (up to ${ORDER[n - 1]})`, n => p.play(n)),
    step(0, 30, 1, set.listenRound, n => `Listen round: ${minutes(n)}`, n => { set.listenRound = n; }),
    step(0, 30, 1, set.sendRound, n => `Send round: ${minutes(n)}`, n => { set.sendRound = n; }),
    make("p", { className: "fine", textContent: "Your progress is kept in this browser only." }),
  ], { Done: () => show(page) });
}

// A computer's keyboard: letters answer on Listen, and the space bar is the key on Send.
addEventListener("keydown", e => {
  if ($("#box").open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (page === send) { if (e.code === "Space") { e.preventDefault(); if (!e.repeat) send.down(e.timeStamp); } return; }
  const c = e.key.toUpperCase();
  if (e.key === "Backspace") listen.back();
  else if (!e.repeat && c.length === 1 && p.letters.includes(c)) { e.preventDefault(); listen.tap(c); }
});
addEventListener("keyup", e => {
  if (page === send && e.code === "Space" && !$("#box").open) { e.preventDefault(); send.up(e.timeStamp); }
});

/** Keeps the screen on while the page is in view. */
async function awake() { try { await navigator.wakeLock?.request("screen"); } catch { /* not allowed just now */ } }

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    flashes.forEach(clearTimeout); $("#light").hidden = true; clearTimeout(reward);
    listen.stop(); send.stop(); finger = null; save();
  } else { awake(); if (!$("#box").open) show(page); }
});
addEventListener("resize", fit);

awake();
show(listen);
