import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const a = loadApp();
const g = e => a.get(e);

test("ID がすべて異なる", () => {
  const all = g("ALL");
  assert.equal(new Set(all).size, all.length);
});

test("VOCAB の語が重複しない", () => {
  const ws = g("VOCAB.map(v=>v[0])");
  const dup = ws.filter((w, i) => ws.indexOf(w) !== i);
  assert.deepEqual(dup, []);
});

test("Part 5：空欄1つ・選択肢4つで重複なし・解説あり", () => {
  for (const [id, p] of Object.entries(g("P5MAP"))) {
    assert.equal(p.q.split("___").length - 1, 1, id + " の空欄");
    assert.equal(p.c.length, 4, id + " の選択肢の数");
    assert.equal(new Set(p.c).size, 4, id + " の選択肢の重複");
    assert.ok(p.e && p.e.length > 0, id + " の解説");
    assert.ok(p.t, id + " の分類");
  }
});

test("Part 2：選択肢3つ・a が 0〜2・g と e がある", () => {
  g("P2").forEach((p, i) => {
    assert.equal(p.c.length, 3, "p2:" + i);
    assert.ok([0, 1, 2].includes(p.a), "p2:" + i + " の a");
    assert.ok(p.g && p.e, "p2:" + i + " の g・e");
  });
});

test("コアの問題は、その語の使い方の番号に対応する", () => {
  const core = g("CORE");
  for (const [id, q] of Object.entries(g("CQMAP"))) {
    const c = core[q.w];
    assert.ok(c, id + " の語が図鑑にある");
    const u = q.c ? q.u : q.a;
    assert.ok(Number.isInteger(u) && u >= 0 && u < c.uses.length, id + " の使い方の番号");
  }
});

test("コアの語には図がある", () => {
  const dg = g("DG");
  for (const w of Object.keys(g("CORE"))) assert.ok(dg[w], w + " の図");
});

// ---------- 単語の増量（単位9） ----------
test("単語：182語以上・各5要素・例文に見出しの語（の変化形）が入る", () => {
  const vs = g("VOCAB");
  assert.ok(vs.length >= 182, "VOCAB " + vs.length + " 語");
  const stem = w => w.toLowerCase().replace(/(e|y)$/, "");
  vs.forEach((v, i) => {
    assert.equal(v.length, 5, v[0] + " の要素数");
    assert.ok([0, 1].includes(v[2]), v[0] + " の Part 1 の印");
    if (i < 132) return; // 既存の語は書き換えない（ID の基準で守る）
    const ex = v[3].toLowerCase();
    const words = v[0].toLowerCase().split(/\s+/).filter(w => w.length > 2);
    assert.ok(words.every(w => ex.includes(stem(w))), v[0] + " が例文に無い：" + v[3]);
  });
  const p1 = vs.slice(132).filter(v => v[2] === 1);
  assert.ok(p1.length >= 30, "Part 1 の動作の表現 30");
  assert.ok(p1.some(v => /^is \w+ing$/.test(v[0])) && p1.some(v => /^are being /.test(v[0])) && p1.some(v => /^has been /.test(v[0])), "is ～ing・are being ～・has been ～ の形");
  assert.ok(vs.slice(132).filter(v => v[2] === 0).length >= 20, "基本語 20");
});

// ---------- 耳の基礎（sound/*.js） ----------
const IPA = /[ɐ-ʯʰ-˿θðŋʃʒæʌɔəɪʊː]/;
test("耳の基礎：各日 5組・2語が違う・単語3つ・分類が重ならない・ひとことは60字以内", () => {
  const sb = g("SBANK");
  assert.ok(sb.length >= 1, "SBANK がある");
  const gs = [];
  for (const st of sb) {
    assert.ok(["A", "B", "C", "D"].includes(st.st), st.name + " の段階");
    for (const d of st.days) {
      gs.push(d.g);
      assert.equal(d.pairs.length, 5, d.g + " の組の数");
      for (const p of d.pairs) { assert.equal(p.length, 2, d.g); assert.notEqual(p[0].toLowerCase(), p[1].toLowerCase(), d.g + " " + p); }
      assert.equal(d.words.length, 3, d.g + " の単語");
      for (const w of d.words) assert.ok(w.length === 2 && w[0] && w[1], d.g + " の単語の形");
      assert.ok([0, 1].includes(d.link) && [0, 1].includes(d.ok), d.g + " の link・ok");
      assert.ok(d.tip && d.tip.length <= 60, d.g + " のひとこと（" + (d.tip || "").length + "字）");
    }
  }
  assert.equal(new Set(gs).size, gs.length, "分類 g の重なり");
});
test("耳の基礎：どの文字列にも発音記号が無い", () => {
  assert.doesNotMatch(JSON.stringify(g("SBANK")), IPA);
});
// ---------- Part 5 の決まりカード（p5/rules.js） ----------
test("決まりカード：10ジャンルすべてにあり、要点は3〜6行、例文は英文と和訳", () => {
  const rules = g("P5RULES");
  assert.deepEqual(Object.keys(rules).sort(), g("P5GENRES").sort());
  for (const [k, r] of Object.entries(rules)) {
    assert.ok(r.core && r.core.length <= 60, k + " の core");
    assert.ok(r.points.length >= 3 && r.points.length <= 6, k + " の points の数");
    assert.ok(r.ex.length >= 1 && r.ex.every(e => e.length === 2 && e[0] && e[1]), k + " の例文");
  }
});

test("Part 5 の和訳：各ジャンルの和訳は 0 か 100（途中のまま出さない）", () => {
  const ja = g("P5JA");
  for (const t of g("P5GENRES")) {
    const list = ja[t] || [];
    assert.ok(list.length === 0 || list.length === 100, t + " の和訳 " + list.length + " 件");
    for (const s of list) assert.ok(typeof s === "string" && /[ぁ-んァ-ン一-龯]/.test(s), t + " の和訳が日本語でない：" + s);
  }
  for (const t of Object.keys(ja)) assert.ok(g("P5GENRES").includes(t), "知らないジャンル " + t);
  const n = Object.values(g("P5MAP")).filter(p => p.j).length;
  assert.equal(n, Object.values(ja).reduce((a, l) => a + l.length, 0), "P5MAP の j の数");
});

// 和訳は10ジャンルすべてそろっている（問題を足したら和訳も同じ順で足す）
test("Part 5 の和訳：すべてのジャンルで問題の数と和訳の数が同じ", () => {
  const ja = g("P5JA");
  for (const b of g("P5BANK")) assert.equal((ja[b.t] || []).length, b.items.length, b.t + " の和訳");
  assert.ok(Object.values(g("P5MAP")).every(p => p.j), "和訳の無い問題がある");
});

test("Part 5 の和訳：英文の数字は和訳にもそのまま出る", () => {
  for (const [id, p] of Object.entries(g("P5MAP"))) {
    if (!p.j) continue;
    for (const d of p.q.match(/\d[\d,]*/g) || []) {
      assert.ok(p.j.includes(d.replace(/,$/, "")), id + " の和訳に " + d + " が無い：" + p.j);
    }
  }
});

// ---------- Part 2 の強化 ----------
test("Part 2 型当て：最初の数語（4語以下）・型は P2TYPES のどれか・各型4問以上", () => {
  const types = g("P2TYPES");
  assert.deepEqual([...types].sort(), [...new Set(g("P2").map(p => p.g))].sort(), "P2TYPES は Part 2 の g と同じ名前");
  const head = g("P2HEAD");
  assert.ok(head.length >= 30);
  for (const [i, h] of head.entries()) {
    assert.ok(h[0].trim().split(/\s+/).length <= 4, "p2h:" + i + " は4語以下");
    assert.ok(types.includes(h[1]), "p2h:" + i + " の型");
  }
  for (const t of types) assert.ok(head.filter(h => h[1] === t).length >= 4, t + " は4問以上");
  assert.equal(new Set(head.map(h => h[0].toLowerCase())).size, head.length, "最初の数語の重なり");
});

test("Part 2：60問以上。足した分（30以降）は型ごとに4問以上・和訳あり", () => {
  const p2 = g("P2");
  assert.ok(p2.length >= 60);
  const added = p2.slice(30);
  for (const t of g("P2TYPES")) assert.ok(added.filter(p => p.g === t).length >= 4, t + " を4問以上足す");
  added.forEach((p, i) => assert.ok(p.j && /[ぁ-んァ-ン一-龯]/.test(p.j), "p2:" + (30 + i) + " の和訳"));
  assert.equal(new Set(p2.map(p => p.q)).size, p2.length, "問いの重なり");
});

// ---------- Part 3・4（lp34/*.js） ----------
test("Part 3・4：設問3つ・選択肢4つで重なりなし・言い換えの説明・根拠の行・行ごとの和訳・話し手ごとに違う声", () => {
  const bank = g("L34BANK");
  assert.deepEqual(bank.map(b => b.t).sort(), ["会話", "説明文"].sort());
  let n = 0;
  for (const b of bank) for (const [si, s] of b.sets.entries()) {
    n++;
    const id = b.t + ":" + si;
    assert.equal(s.ja.length, s.lines.length, id + " の和訳の行数");
    const speakers = [...new Set(s.lines.map(l => l[0]))];
    for (const sp of speakers) assert.ok(["f", "m", "f2", "m2"].includes(s.sp[sp]), id + " の話し手 " + sp + " の声");
    const vs = speakers.map(sp => s.sp[sp]);
    assert.equal(new Set(vs).size, vs.length, id + " の話し手ごとの声");
    assert.equal(s.qs.length, 3, id + " の設問の数");
    for (const [qi, q] of s.qs.entries()) {
      assert.equal(q.c.length, 4, id + ":" + qi + " の選択肢の数");
      assert.equal(new Set(q.c).size, 4, id + ":" + qi + " の選択肢の重なり");
      assert.ok(q.para && q.e && q.g, id + ":" + qi + " の言い換え・理由・分類");
      assert.ok(Number.isInteger(q.spot) && q.spot >= 0 && q.spot < s.lines.length, id + ":" + qi + " の根拠の行");
    }
  }
  assert.ok(n >= 10, "10セット以上");
});

// ---------- 読む前の段取りドリル（r7/*.js） ----------
test("段取りドリル：375px でスクロールせずに見える長さ・照合は根拠2か所・選択肢の重なりなし", () => {
  const bank = g("R7BANK");
  const types = bank.map(b => b.t);
  assert.deepEqual([...types].sort(), ["先読み", "照合", "言い換え"].sort());
  for (const b of bank) {
    assert.ok(b.items.length >= 10, b.t + " は10問以上");
    b.items.forEach((it, n) => {
      const id = b.t + ":" + n;
      assert.ok(it.q && it.q.length <= 80, id + " の q（" + (it.q || "").length + "字）");
      assert.ok(it.c.length >= 3 && it.c.length <= 4, id + " の選択肢の数");
      assert.equal(new Set(it.c).size, it.c.length, id + " の選択肢の重なり");
      assert.ok(it.e && it.j, id + " の理由と和訳");
      if (it.docs) {
        assert.ok(it.docs.length <= 2, id + " の文書は2つまで");
        for (const d of it.docs) {
          assert.ok(d.length - 1 >= 1 && d.length - 1 <= 5, id + " の文書の行数");
          for (const line of d.slice(1)) assert.ok(line.length <= 40, id + " の行が長い：" + line);
        }
      }
      if (b.t === "照合") {
        assert.equal(it.docs && it.docs.length, 2, id + " は文書2つ");
        assert.ok(it.spot && it.spot.length >= 2, id + " の根拠の場所");
      }
    });
  }
});

test("耳の基礎：段階 A（子音）は最初の5日がある", () => {
  const a = g("SBANK").filter(s => s.st === "A").flatMap(s => s.days);
  assert.ok(a.length >= 5);
});
