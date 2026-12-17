// コアイメージのデータの形と深さ（設計：docs/design-core-2026-12-17.md 5-6(3)）
import test from "node:test"; import assert from "node:assert/strict";
import { loadApp, read } from "./helpers/load.mjs";

// 深化が終わった語（単位が終わるごとに足す）
const DEEP = [
  "at", "on", "in", "by", "until", "for", "during", "since", "within", // C5a
  "take", "get", "make", "have", "give", "come", "go", "bring", "put", "keep", "hold", "run", "save", // C6
  "to", "from", "toward", "with", "of", "about", "into", "out", "off", "up", "down", // C5b
  "over", "under", "above", "below", "through", "throughout", "across", "along", "around", // C5c
  "between", "among", "against", "beyond", "behind", "before", "after", // C5d
  "back", "away", // C7a
  "look", "turn", "set", "pick", // C7b1
  "call", "leave", "do", "work", // C7b2
  "fill", "carry", "pay", "show", // C7b3
];
// 空欄の問題を作らない使い方（"語:使い方番号" → 理由）
const NO_BLANK = {
  "save:4": "「温存する・取っておく」は keep も同じ文に入る（save/keep your energy）。save と keep は vs の組なので、誤りに keep を入れずに作れない",
  "pick:3": "「摘む」は take・get も同じ文に入る（take/get some apples at the farm）。pick の vs の語（take・get）を誤りに入れて作れないので、意味の問題を2つにした",
  "carry:0": "「運ぶ・持ち歩く」は bring・take・hold・keep も同じ文に入ることが多く（bring/take/carry your bag）、carry の vs の語（bring・hold）を誤りに入れて作れないので、意味の問題を2つにした",
  "toward:2": "「〜に充てる」は go to／go into／go toward the cost のどれも言うため、空欄にすると正解が1つに決まらない",
  "of:3": "見えている材料でも made from wood と言う人が多く、made of／made from の空欄は正解が1つに決まらない",
  "down:3": "「道を進んで」は down the street も up the street も同じ意味で使うため、空欄にすると正解が1つに決まらない",
};
// すべての語に vs があるか（C4 で true）
const VS_ALL = true;
// vs の相手が CORE に無くてよいもの（"語:相手" → 理由）
const VS_OUTSIDE = { "during:while": "while は接続詞で CORE の語ではないが、during と取り違えやすい代表なので残す（vsNote は while を選んだときに during 側から引ける）" };
// すべての問題に j・e・x があるか（C3 で true）
const JE_ALL = true;

// 深化の前（2026-12-17）にあった問題の数（語ごと）。これより後ろの番号が「新しい問題」（ID の基準を更新しても検査が外れないように）
const ORIG = { at: 7, on: 7, in: 9, by: 8, until: 5, for: 7, during: 3, since: 4, within: 4, to: 7, from: 6, toward: 4, with: 6, of: 7, about: 6,
  over: 7, under: 5, above: 4, below: 4, through: 5, throughout: 2, across: 4, along: 4, around: 4, into: 4, out: 5, off: 5, up: 5, down: 5,
  between: 3, among: 4, against: 3, beyond: 3, behind: 3, before: 3, after: 4,
  take: 5, get: 5, make: 4, have: 4, give: 3, come: 4, go: 4, bring: 3, put: 4, keep: 4, hold: 4, run: 4, save: 5 };

const a = loadApp();
const CORE = a.get("CORE"), Q = a.get("CQMAP");
const base = JSON.parse(read("tests/fixtures/ids.json"));
const useOf = q => (q.c ? q.u : q.a);
const isNew = id => { const [, w, n] = id.split(":"); return +n >= (ORIG[w] || 0); };
const linked = (x, y) => [[x, y], [y, x]].some(([p, r]) => CORE[p] && (CORE[p].vs || []).some(v => v[0] === r));
const qsOf = (w, k) => Object.entries(Q).filter(([, q]) => q.w === w && useOf(q) === k);

test("どの使い方にも、対応する問題が1つ以上ある", () => {
  const miss = [];
  for (const [w, c] of Object.entries(CORE)) c.uses.forEach((_, k) => { if (!qsOf(w, k).length) miss.push(w + ":" + k); });
  assert.deepEqual(miss, []);
});

test("意味の問題は [ ] がちょうど1つ、空欄の問題は ___ がちょうど1つ・選択肢4つで重複なし", () => {
  for (const [id, q] of Object.entries(Q)) {
    if (q.c) {
      assert.equal(q.s.split("___").length - 1, 1, id + " の空欄");
      assert.equal(q.c.length, 4, id + " の選択肢の数");
      assert.equal(new Set(q.c.map(x => x.toLowerCase())).size, 4, id + " の選択肢の重複");
    } else {
      assert.equal((q.s.match(/\[[^\]]+\]/g) || []).length, 1, id + " の [ ]");
    }
  }
});

test("新しい問題：j・e・x があり、文は15語以内、e は使い方の説明と同じ文でない", () => {
  for (const [id, q] of Object.entries(Q)) {
    if (!isNew(id)) continue;
    assert.ok(q.j && /[ぁ-んァ-ン一-龯]/.test(q.j), id + " の和訳");
    assert.ok(q.e && q.e.length > 0, id + " の手がかり");
    assert.ok(["d", "b", "t"].includes(q.x), id + " の場面");
    assert.ok(q.s.trim().split(/\s+/).length <= 15, id + " が長い：" + q.s);
    assert.notEqual(q.e, CORE[q.w].uses[useOf(q)][2], id + " の手がかりが使い方の説明と同じ");
  }
});

test("新しい空欄の問題：正解は見出しの語（動詞は原形）、誤りの1つ以上が正解の語と vs でつながる", () => {
  for (const [id, q] of Object.entries(Q)) {
    if (!isNew(id) || !q.c) continue;
    assert.equal(q.c[0].toLowerCase(), q.w, id + " の正解");
    assert.ok(q.c.slice(1).some(d => linked(d.toLowerCase(), q.w)), id + " の誤りに vs のつながりが無い：" + q.c.join("/"));
  }
});

test("vs の相手は CORE にある（決めた例外を除く）", () => {
  const bad = [];
  for (const [w, c] of Object.entries(CORE)) for (const v of c.vs || []) if (!CORE[v[0]] && !VS_OUTSIDE[w + ":" + v[0]]) bad.push(w + ":" + v[0]);
  assert.deepEqual(bad, []);
});

test("すべての語に vs が1組以上（C4 から）", { skip: !VS_ALL }, () => {
  const no = Object.keys(CORE).filter(w => !(CORE[w].vs && CORE[w].vs.length));
  assert.deepEqual(no, []);
});

test("すべての問題に j・e・x がある（C3 から）", { skip: !JE_ALL }, () => {
  const no = Object.entries(Q).filter(([, q]) => !(q.j && q.e && ["d", "b", "t"].includes(q.x))).map(([id]) => id);
  assert.deepEqual(no, []);
});

test("英文の数字は和訳にもそのまま出る", () => {
  for (const [id, q] of Object.entries(Q)) {
    if (!q.j) continue;
    for (const d of q.s.match(/\d[\d,]*/g) || []) assert.ok(q.j.includes(d.replace(/,$/, "")), id + " の和訳に " + d + " が無い：" + q.j);
  }
});

test("深化が終わった語：各使い方に意味1・空欄1以上・合計2以上、場面がかたよらない、t が4割以上", () => {
  const bad = [];
  for (const w of DEEP) {
    const c = CORE[w];
    assert.ok(c, w + " が CORE にある");
    c.uses.forEach((_, k) => {
      const qs = qsOf(w, k).map(([, q]) => q);
      const m = qs.filter(q => !q.c).length, b = qs.filter(q => q.c).length;
      if (m < 1) bad.push(w + ":" + k + " 意味の問題が無い");
      if (b < 1 && !NO_BLANK[w + ":" + k]) bad.push(w + ":" + k + " 空欄の問題が無い");
      if (qs.length < 2) bad.push(w + ":" + k + " 問題が2つ未満");
      const xs = qs.map(q => q.x).filter(Boolean);
      if (new Set(xs).size < Math.min(xs.length, 3)) bad.push(w + ":" + k + " 場面がかたよる " + xs.join(""));
    });
  }
  // 設計 5-1(2)「語全体では t を4割以上」：深化した語の問題をまとめて数える
  const xs = Object.values(Q).filter(q => DEEP.includes(q.w) && q.x).map(q => q.x);
  if (xs.length && xs.filter(x => x === "t").length / xs.length < 0.4) bad.push("深化した語全体の t が4割未満 " + xs.filter(x => x === "t").length + "/" + xs.length);
  assert.deepEqual(bad, []);
});

test("比べ図：まぎらわしい組の図があり（8組まで）、図の中身が空でない", () => {
  const dgx = a.get("DGX");
  for (const w of ["for", "during", "since", "between", "among", "over", "above", "come", "go", "take", "bring"]) assert.ok(dgx[w] && dgx[w].length >= 2, w + " の比べ図");
  const pairs = new Set();
  for (const [w, list] of Object.entries(dgx)) {
    assert.ok(CORE[w], w + " が CORE にある");
    for (const d of list) assert.ok(d[0] && d[1] && d[1].length > 20, w + " の図");
    list.slice(1).forEach(d => pairs.add([list[0][0], d[0]].sort().join("|")));
  }
  assert.ok(pairs.size <= 8, "比べ図の組 " + pairs.size);
});

test("ORIG（深化の前の問題）は、どれも ID の基準にある", () => {
  for (const [w, n] of Object.entries(ORIG)) for (let i = 0; i < n; i++) assert.ok(("c:" + w + ":" + i) in base, "c:" + w + ":" + i);
  assert.equal(Object.values(ORIG).reduce((x, y) => x + y, 0), 229);
});

test("NO_BLANK・DEEP に書いた語と使い方は実在する", () => {
  for (const k of Object.keys(NO_BLANK)) { const [w, u] = k.split(":"); assert.ok(CORE[w] && CORE[w].uses[+u], k); }
  assert.equal(new Set(DEEP).size, DEEP.length);
});

test("使い方の番号が文と合う（最終確認で見つかった取り違え：c:to:9 prefer A to B・c:to:10 to my surprise）", () => {
  const prefer = Object.entries(Q).filter(([, q]) => q.w === "to" && /prefer/.test(q.s));
  const surprise = Object.entries(Q).filter(([, q]) => q.w === "to" && /surprise/.test(q.s));
  for (const [id, q] of prefer) assert.equal(useOf(q), 4, id + " は prefer A to B（使い方4）");
  for (const [id, q] of surprise) assert.equal(useOf(q), 3, id + " は to my surprise（使い方3）");
});
