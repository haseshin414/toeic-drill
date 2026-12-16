import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const rec = o => ({ [KEY]: JSON.stringify(Object.assign({ srs: {}, days: {}, p5t: [], hist: {} }, o)) });
const past = 1e12; // 時期が来た状態（ずっと昔）

test("古い記録（opt なし）でも読める。音はオンが初期値で、ほかはそのまま", () => {
  const srs = { "v:lean": { b: 2, d: 5 } };
  const a = loadApp({ storage: rec({ srs, days: { "2026-12-15": 4 }, p5t: [12], hist: { "単語・Part 1の語": [1, 0, 1] } }) });
  assert.equal(a.get("S.opt.mute"), false);
  assert.deepEqual(a.get("S.srs"), srs);
  assert.deepEqual(a.get("S.days"), { "2026-12-15": 4 });
  assert.deepEqual(a.get("S.p5t"), [12]);
  assert.deepEqual(a.get("S.hist"), { "単語・Part 1の語": [1, 0, 1] });
});

test("ホームの一番上に「今日の5分」がある（モード一覧より前）", () => {
  const a = loadApp();
  const h = a.html();
  assert.ok(h.includes('id="today"'));
  assert.ok(h.indexOf('id="today"') < h.indexOf('class="modes"'));
  assert.ok(h.includes('id="lazy"') && h.includes('id="mute"'));
  assert.match(h, /音：オン/);
});

test("音オフなら Part 2 は時期が来ていても出ない", () => {
  const srs = {}; for (let i = 0; i < 30; i++) srs["p2:" + i] = { b: 1, d: past };
  const a = loadApp({ storage: rec({ srs, opt: { mute: true } }) });
  const ids = a.get("todayIds(false)");
  assert.ok(ids.length > 0);
  assert.equal(ids.filter(x => x.startsWith("p2:")).length, 0);
  assert.match(a.html(), /音：オフ（音が要る問題は出ません）/);
});

test("音オフなら弱点ドリルにも音が要る問題（Part 2・型当て・Part 3・4）が出ない", () => {
  const srs = { "p2:0": { b: 0, d: past }, "p2h:0": { b: 0, d: past }, "l:会話:0:0": { b: 0, d: past }, "p5:品詞:0": { b: 0, d: past } };
  const hist = { "Part 2・疑問詞": [0, 0, 0] };
  const on = loadApp({ storage: rec({ srs, hist }) });
  assert.ok(on.get("weakIds()").some(x => /^(p2|p2h|l):/.test(x)), "音オンなら出る（前提）");
  const a = loadApp({ storage: rec({ srs, hist, opt: { mute: true } }) });
  const w = a.get("weakIds()");
  assert.ok(w.includes("p5:品詞:0"));
  assert.deepEqual(w.filter(x => /^(p2|p2h|l|s):/.test(x)), []);
  a.run('run("w")');
  assert.ok(a.get("cur.ids").every(x => !/^(p2|p2h|l|s):/.test(x)));
});

test("Part 5 が50問たまっていても新しい問題が入る", () => {
  const srs = {}; for (let i = 0; i < 50; i++) srs["p5:品詞:" + i] = { b: 1, d: past + i };
  const a = loadApp({ storage: rec({ srs }) });
  const ids = a.get("todayIds(false)");
  assert.equal(ids.length, 12);
  assert.ok(ids.some(id => !srs[id]));
});

test("初めての人の「今日は面倒」は単語3問", () => {
  const a = loadApp();
  const ids = a.get("todayIds(true)");
  assert.equal(ids.length, 3);
  assert.ok(ids.every(id => id.startsWith("v:")));
});

test("夜0時をまたいでも、連続記録が正しい日に付く", () => {
  const a = loadApp({ now: new Date(2026, 11, 16, 23, 59).getTime() });
  a.run('grade("v:lean",2)');
  a.setNow(new Date(2026, 11, 17, 0, 1).getTime());
  const ids = a.get("todayIds(true)");
  assert.equal(ids.length, 3);
  for (const id of ids) a.run(`grade(${JSON.stringify(id)},2)`);
  assert.equal(a.get("streak()"), 2);
  assert.deepEqual(a.get("S.days"), { "2026-12-16": 1, "2026-12-17": 3 });
});

test("音オフでは読み上げも鳴らない", () => {
  const a = loadApp({ speech: true, storage: rec({ opt: { mute: true } }) });
  a.run('say("x")');
  assert.deepEqual(a.spoken, []);
  const b = loadApp({ speech: true });
  b.run('say("x")');
  assert.deepEqual(b.spoken, ["x"]);
});

test("音の切り替えは記録に残る", () => {
  const a = loadApp();
  a.el("mute").onclick();
  assert.equal(a.get("S.opt.mute"), true);
  assert.equal(JSON.parse(a.store.get(KEY)).opt.mute, true);
});

test("今日の5分は1タップで始まり、結果のあと「もう5分」。もう5分・今日は面倒のあとはホームだけ", () => {
  const a = loadApp();
  a.el("today").onclick();
  assert.equal(a.get("cur.mode"), "t");
  assert.equal(a.get("cur.ids.length"), 12);
  a.run("summary(cur)");
  assert.ok(a.html().includes('id="again"') && a.html().includes("もう5分"));
  a.el("again").onclick();
  assert.equal(a.get("cur.mode"), "t2");
  a.run("summary(cur)");
  assert.ok(!a.html().includes('id="again"') && a.html().includes('id="home"'));
  a.run('run("lazy")');
  assert.equal(a.get("cur.ids.length"), 3);
  a.run("summary(cur)");
  assert.ok(!a.html().includes('id="again"'));
});
