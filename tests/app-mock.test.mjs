import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const NOW = new Date(2026, 11, 16, 8, 0, 0).getTime();
const store = mock => ({ "toeic-drill-v1": JSON.stringify({ srs: {}, days: {}, p5t: [], hist: {}, mock }) });

test("ホームの「週1ミニ模試」は、1回も無いか7日たったときだけ出る", () => {
  assert.match(loadApp({ now: NOW }).html(), /id="m-mock"/);
  assert.doesNotMatch(loadApp({ now: NOW, storage: store([{ at: "2026-12-12", parts: {} }]) }).html(), /id="m-mock"/);
  assert.match(loadApp({ now: NOW, storage: store([{ at: "2026-12-09", parts: {} }]) }).html(), /id="m-mock"/);
});

test("ミニ模試の問題：Part 2・Part 3・4（1セット3問続き）・Part 5 10問・段取り5問。音オフなら音の要る問題なし", () => {
  const a = loadApp({ now: NOW, speech: true });
  a.el("m-mock").onclick();
  const ids = a.get("cur.ids");
  assert.equal(a.get("cur.mode"), "mock");
  assert.equal(ids.filter(x => x.startsWith("p2:")).length, 5);
  assert.equal(ids.filter(x => x.startsWith("p5:")).length, 10);
  assert.equal(ids.filter(x => x.startsWith("r7:")).length, 5);
  const l = ids.map((x, i) => [x, i]).filter(([x]) => x.startsWith("l:"));
  assert.equal(l.length, 3);
  assert.equal(l[2][1] - l[0][1], 2); // 続いている
  assert.equal(new Set(l.map(([x]) => x.split(":").slice(0, 3).join(":"))).size, 1); // 同じセット

  const m = loadApp({ now: NOW, speech: true });
  m.run("S.opt.mute=true");
  m.run('run("mock")');
  assert.ok(m.get("cur.ids").every(x => !/^(s|p2|l|p2h):/.test(x)));
});

test("結果は Part 別の正答率と前の回の棒だけ。「推定」「スコア」を出さない。S.mock に残る", () => {
  const a = loadApp({ now: NOW, storage: store([{ at: "2026-12-01", parts: { "Part 5": [6, 10] } }]) });
  a.run('show({mode:"mock",ids:["p5:品詞:0","p5:品詞:1","r7:照合:0"],i:0,ok:0,miss:[],answers:[]})');
  a.run('finish(cur,"p5:品詞:0",true,"x","")');
  a.run('finish(cur,"p5:品詞:1",false,"x","")');
  a.run('finish(cur,"r7:照合:0",true,"x","")');
  a.run("cur.i=3; show(cur)");
  const h = a.html();
  assert.match(h, /Part 5/);
  assert.match(h, /50%/);
  assert.match(h, /段取り/);
  assert.match(h, /100%/);
  assert.match(h, /class="mockbars"/);
  assert.doesNotMatch(h, /推定|スコア/);
  const mk = a.get("S.mock");
  assert.equal(mk.length, 2);
  assert.deepEqual(mk[1], { at: "2026-12-16", parts: { "Part 5": [1, 2], "段取り": [1, 1] } });
});

test("最後の模試で8割未満の Part の問題が、今日の5分の弱点で先に並ぶ", () => {
  // Part 5 と 単語 の両方が弱点。模試では Part 5 だけが8割未満
  const hist = { "Part 5・品詞": [0, 0, 0, 1], "単語・ビジネスの語": [0, 0, 0, 1] };
  const s = { srs: {}, days: {}, p5t: [], hist, mock: [{ at: "2026-12-15", parts: { "Part 5": [3, 10] } }] };
  const a = loadApp({ now: NOW, storage: { "toeic-drill-v1": JSON.stringify(s) } });
  const w = a.get("weakOrder()");
  assert.ok(w.length > 0);
  const firstV = w.findIndex(x => x.startsWith("v:"));
  const lastP5 = w.map(x => x.startsWith("p5:")).lastIndexOf(true);
  assert.ok(lastP5 >= 0);
  if (firstV >= 0) assert.ok(lastP5 < firstV, "Part 5 が単語より前");
});
