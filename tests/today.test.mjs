import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts } from "./helpers/load.mjs";

const a = loadScripts(["js/today.js"]);
const planToday = o => a.get(`planToday(${JSON.stringify(o)})`);
const planLazy = o => a.get(`planLazy(${JSON.stringify(o)})`);
const MIX = { n: 12, minFresh: 1, weakShare: 0.25 };
const ids = (p, k) => Array.from({ length: k }, (_, i) => p + i);

test("TODAY_MIX の値", () => {
  const m = a.get("TODAY_MIX");
  assert.equal(m.n, 12); assert.equal(m.lazyN, 3); assert.equal(m.minFresh, 1); assert.equal(m.weakShare, 0.25);
});
test("復習が多くても新しい問題が1問入る", () => {
  const r = planToday({ due: ids("d", 20), weak: [], fresh: ids("f", 5), ...MIX });
  assert.equal(r.length, 12); assert.equal(r.filter(x => x.startsWith("f")).length, 1);
});
test("復習も弱点もなければ新しい問題だけ", () => assert.deepEqual(planToday({ due: [], weak: [], fresh: ids("f", 30), ...MIX }), ids("f", 12)));
test("弱点は約4分の1", () => {
  const r = planToday({ due: ids("d", 3), weak: ids("w", 5), fresh: ids("f", 10), ...MIX });
  assert.deepEqual(r, [...ids("d", 3), "w0", "w1", "w2", "f0", "w3", "w4", "f1", "f2", "f3"].slice(0, 12));
});
test("全部空なら空", () => assert.deepEqual(planToday({ due: [], weak: [], fresh: [], ...MIX }), []));
test("同じ ID が複数の列にあっても1回だけ", () => {
  const r = planToday({ due: ["a", "b"], weak: ["a", "c"], fresh: ["c", "d"], ...MIX });
  assert.equal(new Set(r).size, r.length);
  assert.deepEqual([...r].sort(), ["a", "b", "c", "d"]);
});
test("候補が n より少なければ、ある分だけ", () => assert.equal(planToday({ due: ["d0"], weak: [], fresh: ["f0"], ...MIX }).length, 2));
test("今日は面倒：易しい復習が足りなければ補う", () => assert.deepEqual(planLazy({ easy: ["e0"], fallback: ["v0", "v1"], n: 3 }), ["e0", "v0", "v1"]));
test("今日は面倒：易しい復習が多ければ先頭から n 個・重複なし", () => {
  assert.deepEqual(planLazy({ easy: ["e0", "e1", "e2", "e3"], fallback: ["v0"], n: 3 }), ["e0", "e1", "e2"]);
  assert.deepEqual(planLazy({ easy: ["e0"], fallback: ["e0", "v1", "v2"], n: 3 }), ["e0", "v1", "v2"]);
});
