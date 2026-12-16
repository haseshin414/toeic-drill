import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts, loadApp } from "./helpers/load.mjs";

const a = loadScripts(["js/today.js", "js/backup.js", "js/mock.js"]);
const J = v => JSON.stringify(v);

test("MOCK_MIX は 耳5・Part2 5・Part3・4 3・Part5 10・段取り5", () => {
  assert.deepEqual(a.get("MOCK_MIX"), { s: 5, p2: 5, l: 3, p5: 10, r7: 5 });
});

test("partOf：ID の頭で Part を決める（p2h は Part 2 と区別）", () => {
  assert.equal(a.get('partOf("s:A:3")'), "耳の基礎");
  assert.equal(a.get('partOf("p2:12")'), "Part 2");
  assert.equal(a.get('partOf("l:0:1:2")'), "Part 3・4");
  assert.equal(a.get('partOf("p5:品詞:4")'), "Part 5");
  assert.equal(a.get('partOf("r7:照合:0")'), "段取り");
  assert.equal(a.get('partOf("p2h:3")'), "");
});

test("mockPlan：種類ごとに決まった数だけ取る。音オフなら耳・Part 2・Part 3・4 を除く", () => {
  const pools = { s: ["s:A:0", "s:A:1"], p2: ["p2:0", "p2:1", "p2:2", "p2:3", "p2:4", "p2:5"], l: ["l:0:0:0", "l:0:0:1", "l:0:0:2"],
    p5: Array.from({ length: 12 }, (_, i) => "p5:品詞:" + i), r7: ["r7:照合:0", "r7:照合:1"] };
  const on = a.get(`mockPlan(${J(pools)}, MOCK_MIX, false)`);
  assert.equal(on.filter(x => x.startsWith("s:")).length, 2);
  assert.equal(on.filter(x => x.startsWith("p2:")).length, 5);
  assert.equal(on.filter(x => x.startsWith("l:")).length, 3);
  assert.equal(on.filter(x => x.startsWith("p5:")).length, 10);
  assert.equal(on.length, 2 + 5 + 3 + 10 + 2);
  const off = a.get(`mockPlan(${J(pools)}, MOCK_MIX, true)`);
  assert.ok(off.length > 0);
  assert.ok(off.every(x => !/^(s|p2|l):/.test(x)), off.join(","));
});

test("mockResult：Part ごとに [正解数, 問題数]", () => {
  const r = a.get(`mockResult(${J([{ id: "p5:品詞:0", ok: 1 }, { id: "p5:品詞:1", ok: 0 }, { id: "p2:3", ok: 1 }])}, "2026-12-16")`);
  assert.deepEqual(r, { at: "2026-12-16", parts: { "Part 5": [1, 2], "Part 2": [1, 1] } });
});

test("mockDue：1回も無ければ true。最後から6日は false、7日で true", () => {
  assert.equal(a.get('mockDue([], "2026-12-16")'), true);
  const m = J([{ at: "2026-12-01", parts: {} }, { at: "2026-12-10", parts: {} }]);
  assert.equal(a.get(`mockDue(${m}, "2026-12-16")`), false);
  assert.equal(a.get(`mockDue(${m}, "2026-12-17")`), true);
  assert.equal(a.get(`mockDue(${J([{ at: "2026-12-28", parts: {} }])}, "2027-01-04")`), true); // 年またぎ
});

test("mockWeakKinds：8割未満の Part の種類（ID の頭）", () => {
  const last = J({ at: "2026-12-16", parts: { "Part 5": [7, 10], "Part 2": [4, 5], "段取り": [3, 5] } });
  assert.deepEqual(a.get(`mockWeakKinds(${last})`), ["p5", "r7"]);
  assert.deepEqual(a.get("mockWeakKinds(null)"), []);
});

test("mockAdd：最大26件（古いものから消す）", () => {
  const list = Array.from({ length: 26 }, (_, i) => ({ at: "2026-01-" + String(i + 1).padStart(2, "0"), parts: {} }));
  const r = a.get(`mockAdd(${J(list)}, {at:"2026-12-16",parts:{}})`);
  assert.equal(r.length, 26);
  assert.equal(r[0].at, "2026-01-02");
  assert.equal(r[25].at, "2026-12-16");
});

test("書き出しの検査：mock は26件までの {at, parts:{Part:[ok,n]}}", () => {
  assert.equal(a.get(`BACKUP_CHECKS.mock(${J([{ at: "2026-12-16", parts: { "Part 5": [7, 10] } }])})`), true);
  assert.equal(a.get(`BACKUP_CHECKS.mock(${J([{ at: "x", parts: {} }])})`), false);
  assert.equal(a.get(`BACKUP_CHECKS.mock(${J([{ at: "2026-12-16", parts: { "Part 5": [11, 10] } }])})`), false);
  assert.equal(a.get(`BACKUP_CHECKS.mock(${J(Array(27).fill({ at: "2026-12-16", parts: {} }))})`), false);
});

test("古い記録（mock が無い）を読むと S.mock は []", () => {
  const app = loadApp({ storage: { "toeic-drill-v1": JSON.stringify({ srs: {}, days: {}, p5t: [], hist: {} }) } });
  assert.deepEqual(app.get("S.mock"), []);
});
