import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const rec = o => ({ [KEY]: JSON.stringify(Object.assign({ srs: {}, days: {}, p5t: [], hist: {} }, o)) });
const offline = { fetch: async () => { throw new Error("offline"); }, Audio: class { play() { return Promise.resolve(); } pause() {} } };
const voices = [{ name: "Samantha", lang: "en-US" }, { name: "Aaron", lang: "en-US" }, { name: "Daniel", lang: "en-GB" }];

test("Part 3・4 の ID は l:種類:セット:設問 で ALL に入り、分類は「Part 3・4・分類」", () => {
  const a = loadApp();
  const ids = a.get("LID");
  assert.equal(ids.length, 30);
  assert.equal(ids[0], "l:会話:0:0");
  assert.ok(a.get('ALL.includes("l:説明文:4:2")'));
  assert.equal(a.get('cat("l:会話:1:1")'), "Part 3・4・意図問題");
  assert.equal(a.get('idText("l:会話:0:0")'), "What is the woman's problem?");
});

test("答える前は本文も和訳も出さず、設問だけを見せる", () => {
  const a = loadApp({ speech: true, globals: offline, voices });
  a.el("m-l").onclick();
  assert.equal(a.get("cur.mode"), "l");
  assert.deepEqual(a.get("cur.ids"), ["l:会話:0:0", "l:会話:0:1", "l:会話:0:2"]);
  const h = a.html();
  assert.match(h, /What is the woman&#39;s problem\?/);
  assert.doesNotMatch(h, /hasn&#39;t arrived/);
  assert.doesNotMatch(h, /まだ届いていません/);
  assert.match(h, /id="l-play"/);
});

test("音声を流す → 3問に答える → 本文・和訳・根拠の行・言い換えが出て、3つの ID を記録", async () => {
  const a = loadApp({ speech: true, globals: offline, voices });
  a.run('run("l")');
  a.el("l-play").onclick(); // 鳴り終わりを待つ作り（偽の読み上げは終わりを知らせない）ので、待たずに進む
  await new Promise(r => setTimeout(r, 0));
  assert.ok(a.spoken.length >= 1, "読み上げで流れる");
  assert.doesNotMatch(a.html(), /hasn&#39;t arrived/, "流したあとも、答えるまで本文は出ない");
  for (let qi = 0; qi < 3; qi++) {
    const k = a.get(`L34CUR.order[${qi}].indexOf(0)`);
    a.el(`q${qi}c${k}`).onclick();
  }
  const h = a.html();
  assert.match(h, /hasn&#39;t arrived/);
  assert.match(h, /まだ届いていません/);
  assert.match(h, /言い換え/);
  assert.match(h, /has not been delivered/);
  assert.match(h, /class="line spot"/);
  assert.match(h, /id="l-again"/);
  for (let qi = 0; qi < 3; qi++) assert.equal(a.get(`S.srs["l:会話:0:${qi}"].b`), 1);
  a.el("l-next").onclick();
  assert.match(a.html(), /結果/);
});

test("行を選んで、チップを並べて書き取る（記録はしない）", () => {
  const a = loadApp({ speech: true, globals: offline, voices });
  a.run('run("l")');
  a.run("L34CUR.answers=[0,0,0]; l34Reveal()");
  const before = JSON.stringify(a.get("S.srs"));
  a.el("dict1").onclick();
  const line = a.get("L34CUR.set.lines[1][1]").split(" ");
  const chips = a.get("L34CUR.chips");
  const used = new Set();
  for (const w of line) { const i = chips.findIndex((c, j) => c === w && !used.has(j)); used.add(i); a.el("cp" + i).onclick(); }
  assert.match(a.html(), /正しい順です/);
  assert.equal(JSON.stringify(a.get("S.srs")), before);
});

test("音オフなら今日の5分に l: が入らず、Part 3・4 は始まらない", () => {
  const a = loadApp({ storage: rec({ opt: { mute: true } }) });
  assert.equal(a.get('todayIds(false).filter(x=>x.startsWith("l:")).length'), 0);
  a.run('run("l")');
  assert.notEqual(a.get("cur&&cur.mode"), "l");
});

test("音オンなら、今日の5分に Part 3・4 が1セット（3問続けて）まで入る", () => {
  const a = loadApp();
  a.run('ALL.filter(id=>!id.startsWith("l:")&&!id.startsWith("s:")).forEach(id=>S.srs[id]={b:3,d:Date.now()+1e10})');
  const ids = a.get("todayIds(false)");
  const l = ids.filter(x => x.startsWith("l:"));
  assert.equal(l.length, 3);
  const i = ids.indexOf(l[0]);
  assert.deepEqual(ids.slice(i, i + 3), l);
  assert.equal(new Set(l.map(x => x.split(":").slice(0, 3).join(":"))).size, 1);
});

test("話し手の声が足りない端末では、画面で知らせる", () => {
  const a = loadApp({ speech: true, globals: offline, voices: [{ name: "Samantha", lang: "en-US" }] });
  a.run('run("l")');
  assert.match(a.html(), /声が少ない/);
  const b = loadApp({ speech: true, globals: offline, voices });
  b.run('run("l")');
  assert.doesNotMatch(b.html(), /声が少ない/);
});

test("先読みに Part 3・4 の次の3セットの音声（ファイルがあるもの）が入る", () => {
  const a = loadApp();
  a.run('AUDIO["l:会話:0:0:f"]="audio/l/x.mp3"; AUDIO["l:説明文:4:0:m"]="audio/l/far.mp3"');
  const w = a.get("audioWanted()");
  assert.ok(w.includes("audio/l/x.mp3"));
  assert.ok(!w.includes("audio/l/far.mp3"));
});
