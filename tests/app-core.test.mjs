import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const rec = o => ({ [KEY]: JSON.stringify(Object.assign({ srs: {}, days: {}, p5t: [], hist: {} }, o)) });
const J = s => JSON.stringify(s);
// 問題を1つだけ出す
const showQ = (a, id) => a.run(`show({mode:"c",ids:[${J(id)}],i:0,ok:0,miss:[]})`);
// 選択肢の中から、その文字の位置を探して選ぶ
const choose = (a, word) => a.run(`CCUR.done(CCUR.opts.indexOf(${J(word)}))`);

test("解いたあと、正解 → 手がかり → 和訳 → まぎらわしい語 → 図鑑の順に出る", () => {
  const a = loadApp();
  a.run(`CQMAP["c:by:0"].e="締め切りの日 Friday＋submit（1回で終わる）→ by"; CQMAP["c:by:0"].j="金曜までに報告書を出してください。"`);
  showQ(a, "c:by:0");
  choose(a, "until");
  const h = a.el("after").innerHTML;
  const pos = ["正解は", "手がかり", "和訳", 'class="vsnote"', 'class="card"'].map(s => h.indexOf(s));
  assert.ok(pos.every(p => p >= 0), "全部ある：" + pos);
  assert.deepEqual([...pos].sort((x, y) => x - y), pos, "順番");
  assert.match(h, /金曜までに報告書を出してください。/);
});

test("j・e が無い問題では手がかり・和訳の行を出さない", () => {
  const a = loadApp();
  a.run(`delete CQMAP["c:at:0"].j; delete CQMAP["c:at:0"].e`);
  showQ(a, "c:at:0");
  a.run("CCUR.done(CCUR.a)");
  const h = a.el("after").innerHTML;
  assert.doesNotMatch(h, /手がかり|和訳：/);
  assert.match(h, /正解は/);
});

test("CORE に無い語・大文字の語を選んでも落ちない", () => {
  const a = loadApp();
  showQ(a, "c:during:0");
  choose(a, "while");
  assert.match(a.el("after").innerHTML, /during と while/);
  const b = loadApp();
  showQ(b, "c:about:0");
  choose(b, "For");
  assert.match(b.el("after").innerHTML, /正解は/);
});

test("意味の問題でも手がかり・和訳が出る", () => {
  const a = loadApp();
  a.run(`CQMAP["c:at:4"].e="trade show（催し）→ 出来事の場"; CQMAP["c:at:4"].j="去年、見本市でリーさんに会った。"`);
  showQ(a, "c:at:4");
  a.run("CCUR.done(CCUR.a)");
  const h = a.el("after").innerHTML;
  assert.ok(h.indexOf("手がかり") > 0 && h.indexOf("手がかり") < h.indexOf("和訳"));
});

test("和訳・手がかりに < があってもエスケープされる", () => {
  const a = loadApp();
  a.run(`CQMAP["c:at:0"].j="<b>x</b>"; CQMAP["c:at:0"].e="<i>y</i>"`);
  showQ(a, "c:at:0");
  a.run("CCUR.done(CCUR.a)");
  const h = a.el("after").innerHTML;
  assert.doesNotMatch(h, /<b>x<\/b>|<i>y<\/i>/);
  assert.match(h, /&lt;b&gt;x/);
});

test("図鑑：例文の下に和訳を小さく出す", () => {
  const a = loadApp();
  a.run(`CQMAP["c:by:1"].j="去年から価格が5パーセント上がった。"`);
  a.run(`coreword("by")`);
  assert.match(a.html(), /<small class="ja">去年から価格が5パーセント上がった。<\/small>/);
});

test("図鑑：その使い方の問題がすべて○なら✓、1つでも・や×なら付かない", () => {
  // by の使い方0（そばに）の問題を全部○に。使い方1（期限）は c:by:0 だけ○（ほかは・）
  const a0 = loadApp();
  const use0 = a0.get(`CID.filter(id=>CQMAP[id].w==="by"&&useOf(CQMAP[id])===0)`);
  const srs = { "c:by:0": { b: 1, d: 9e12 } };
  use0.forEach(id => { srs[id] = { b: 2, d: 9e12 }; });
  const a = loadApp({ storage: rec({ srs }) });
  a.run(`coreword("by")`);
  // 使い方の行（<li …><b class="en">）の class だけを取り出す
  const usesHtml = a.html().split('<ul class="uses">')[1].split('<div class="vs">')[0];
  const cls = [...usesHtml.matchAll(/<li( class="[^"]*")?><b class="en">/g)].map(m => m[1] || "");
  assert.equal(cls.length, a.get(`CORE.by.uses.length`));
  assert.match(cls[0], /usedone/, "使い方0 は全部○");
  assert.doesNotMatch(cls[1], /usedone/, "使い方1 は一部だけ○");
  assert.doesNotMatch(cls[2], /usedone/, "使い方2 は未挑戦");
});

// ---------- 学ぶ順番（CORE_STEPS）と「別の文で確かめる」 ----------
test("CORE_STEPS：CORE の語はどれもちょうど1つの段に入っている（段の語に重複なし）", () => {
  const a = loadApp();
  const steps = a.get("CORE_STEPS").flat();
  assert.equal(new Set(steps).size, steps.length, "段の語の重複");
  const miss = Object.keys(a.get("CORE")).filter(w => !steps.includes(w));
  assert.deepEqual(miss, []);
});
test("CORE_STEPS：前置詞の段の間に動詞の段を挟む（前置詞を全部終えてからではない）", () => {
  const a = loadApp();
  const steps = a.get("CORE_STEPS"), core = a.get("CORE");
  const kinds = steps.map(s => s.some(w => core[w] && core[w].k === "v") ? "v" : "p");
  const firstV = kinds.indexOf("v"), lastP = kinds.lastIndexOf("p");
  assert.ok(firstV > 0 && firstV < lastP, kinds.join(""));
});
test("今日の5分：×の使い方の、まだ解いていない別の文が未学習のコアの先頭", () => {
  // by の「期限」（使い方1）は c:by:0 と c:by:7。c:by:0 を間違えた（まだ時期でない）
  const srs = { "c:by:0": { b: 0, d: 9e12 } };
  const a = loadApp({ storage: rec({ srs }) });
  const freshC = a.get(`todayIds(false,40)`).filter(id => id.startsWith("c:") && id !== "c:by:0");
  assert.equal(freshC[0], "c:by:7");
});
test("今日の5分：×が無ければ、コアの未学習は段の順（最初は at）", () => {
  const a = loadApp();
  const freshC = a.get(`todayIds(false,40)`).filter(id => id.startsWith("c:"));
  assert.equal(freshC[0], "c:at:0");
});
