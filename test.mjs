// Run with: node --test
import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./logic.js";
import * as Stories from "./stories.js";
import * as Words from "./words.js";
import { pages, codes } from "./help.js";

const sum = a => a.reduce((x, y) => x + y, 0), times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const seeded = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
const { Progress, Fist, Round } = M;

test("every letter once, each with its own code", () => {
  assert.equal(M.ORDER.length, 41);
  assert.deepEqual([...M.ORDER].sort(), [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?/="].sort());
  for (const c of M.ORDER) assert.equal(M.letter(M.code(c)), c);
  assert.equal(M.letter("......"), undefined);
});
test("PARIS sets the speed: 50 dots, counting the 7 after it", () => {
  assert.equal(sum(M.timeline("PARIS", 20, 20, 0)) + 7 * 60, 3000);
  assert.ok(Math.abs(sum(M.timeline("PARIS", 20, 10, 0)) + 7 * M.gap(20, 10) / 3 - 6000) < 10);
});
test("ready for a new letter only at 18 of 20, the newest included", () => {
  const p = new Progress();
  times(20, () => p.hear("K", true)); assert.ok(!p.ready);
  times(4, () => p.hear("M", true)); assert.ok(p.ready);
  p.grow(); assert.equal(p.letters, "KMU"); assert.ok(!p.ready);
  times(20, i => p.hear(i % 5 ? "U" : "K", i % 5 !== 0)); assert.ok(!p.ready);
  p.play(99); assert.equal(p.known, 41);
  times(20, () => p.hear("X", true)); assert.ok(!p.ready);
});
test("missed letters come up more", () => {
  const p = new Progress({ known: 10 }), n = {}, r = seeded(1);
  for (const c of p.letters) times(8, () => p.hear(c, c !== "R"));
  times(5000, () => { const c = p.pick(p.heard, r); n[c] = (n[c] ?? 0) + 1; });
  assert.ok(n.R > 3 * n.K); assert.equal(Object.keys(n).length, 10);
});
test("levels", () => {
  const after = s => { const p = new Progress(); for (const b of s) p.hear("K", b === "1"); return p.level("K"); };
  for (const s of ["", "0", "11111", "110", "11111100"]) assert.equal(after(s), "learning", s);
  for (const s of ["111111", "01111111", "0000011111111"]) assert.equal(after(s), "well", s);
  for (const s of ["000", "100", "11110000"]) assert.equal(after(s), "poorly", s);
});
test("gaps shrink to full speed", () => {
  const v = Array.from({ length: 40 }, (_, i) => new Progress({ known: i + 2 }).overall(20));
  assert.equal(v[0], 6); assert.equal(v[39], 20); assert.deepEqual([...v].sort((a, b) => a - b), v);
});
test("stories all come up before any returns", () => {
  assert.equal(new Set(Stories.all.map(s => s[0])).size, 25);
  const shown = [], r = seeded(2); let seen = [];
  times(75, () => { const n = Stories.next(seen, r); shown.push(n); seen = Stories.after(seen, n); });
  assert.equal(new Set(shown.slice(0, 25)).size, 25);
  assert.ok(shown.every((n, i) => n !== shown[i - 1]));
});
test("codes written out in stories are right", () => {
  const text = Object.fromEntries(Stories.all);
  const has = (name, letters, between = "   ") => assert.ok(text[name].includes([...letters].map(c =>
    [...M.code(c)].map(m => m === "-" ? "▬" : "●").join(" ")).join(between)), name);
  has("SOS", "SOS", " "); has("The newest letter", "AC", " "); has("Footprints on Mars", "JPL"); has("Whodunit?", "MORSE");
  has("Flying into YYZ", "YYZ"); has("Beethoven sends a V", "V"); has("The beep in your pocket", "SMS");
});
test("codes in the help are their letters run together", () => {
  const signals = pages.flatMap(h => h.entries).filter(e => e[2]);
  assert.equal(signals.length, 8);
  for (const [name, , marks] of signals)
    assert.equal(marks, name === "8 dots" ? ".".repeat(8) : [...name].map(M.code).join(""), name);
  for (const e of pages.flatMap(h => h.entries)) assert.ok(codes(e, M.code).every(c => /^[.-]+$/.test(c)), e[0]);
  assert.equal(M.line(["...---..."], 20, 6, 0).length, 18); // SOS in one piece: a silence and a mark for each of the 9
  assert.equal(Math.max(...M.line(["...---..."], 20, 6, 0)), 180);
  assert.equal(M.code("="), signals.find(e => e[0] === "BT")[2]);
});
test("a round counts only while running", () => {
  const r = new Round(300000);
  assert.equal(r.face(0), "5:00");
  r.run(1000); assert.equal(r.face(2000), "4:59"); assert.equal(r.face(60000), "4:01");
  r.hold(61000); assert.equal(r.face(900000), "4:00");
  r.run(900000); r.run(950000);
  assert.ok(!r.over(1139999)); assert.ok(r.over(1140000)); assert.equal(r.face(2e6), "0:00");
  r.score(true); r.score(false); assert.equal(r.result, "Round done. 1 of 2 right.");
  const none = new Round(0); none.run(0); assert.ok(!none.running); assert.ok(!none.over(99));
});
test("good sending at any speed", () => {
  for (const d of [60, 120, 250]) {
    const f = new Fist();
    for (const c of "K" + M.ORDER) {
      const marks = [...M.code(c)].map(m => m === "-" ? 3 * d : d);
      assert.ok(f.judge(c, marks, Array(marks.length - 1).fill(d)).right, `${c} at ${d}`);
    }
    assert.ok(Math.abs(f.unit - d) < 1);
  }
});
test("bad sending", () => {
  assert.ok(!new Fist().judge("K", [120, 360, 120], [120, 120]).right);
  assert.ok(!new Fist().judge("M", [120, 120], [120]).right);
  assert.equal(new Fist().judge("E", [100, 100], [100]).tip, "Too many presses.");
  const short = new Fist().judge("N", [260, 120], [120]);
  assert.ok(short.right && short.tip.includes("longer"));
  assert.ok(new Fist().judge("K", [360, 120, 360], [400, 400]).tip.includes("less space"));
});
const good = (known, n = 8) => { const p = new Progress({ known }); for (const c of p.letters) p.heard[c] = "1".repeat(n); return p; };
test("words use only letters known well enough, and short ones come first", () => {
  const every = [...Words.basic, ...Words.more];
  assert.equal(new Set(every).size, every.length);
  assert.ok(every.every(w => /^[A-Z]{1,8}$/.test(w)));
  for (const w of "THE BE TO OF AND US I YOU WATER SUN EAT MOUNTAIN NAME LOUSE".split(" ")) assert.ok(Words.basic.includes(w), w);
  for (let known = 6; known <= 41; known++) {
    const p = good(known), words = Words.pool(p);
    assert.ok(words.length >= 12, `${known}`);
    assert.ok(words.every(w => [...w].every(c => p.letters.includes(c)) && w.length <= 3 + known / 5));
  }
  assert.equal(Words.pool(good(41)).length, every.length);
  const p = good(20); p.heard.E = "00001"; assert.ok(Words.pool(p).every(w => !w.includes("E")));
});
test("sentences", () => {
  assert.equal(new Set(Words.sentences).size, Words.sentences.length);
  for (const s of Words.sentences) assert.ok(/^[A-Z]+( [A-Z]+)+$/.test(s) && s.replaceAll(" ", "").length <= 18, s);
  assert.deepEqual(Words.shape("MEET ME", "MEE"), ["MEE·", "··"]);
  const dot = 60, sum1 = sum(M.timeline("PARIS PARIS", 20, 20, 0)); assert.equal(sum1, 3000 + 43 * dot);
});
test("words wait for skill, then come one time in three, and none returns soon", () => {
  const r = seeded(3);
  for (const p of [good(5), good(20, 3), new Progress({ known: 41 })]) times(200, () => assert.equal(Words.next(p, [], r), null));
  for (const known of [6, 10, 41]) {
    const p = good(known); let recent = [], words = 0, said = 0;
    times(3000, () => {
      const w = Words.next(p, recent, r); if (!w) return;
      assert.ok(!recent.slice(-4).includes(w)); recent = [...recent, w].slice(-10); if (w.includes(" ")) said++; else words++;
    });
    assert.ok(Math.abs(words + said - 1000) < 120, `${words} ${said}`); assert.equal(said > 0, known > 6);
  }
});
