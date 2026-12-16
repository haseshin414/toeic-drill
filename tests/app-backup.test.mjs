import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const mine = { srs: { "v:lean": { b: 3, d: 5 } }, days: { "2026-12-15": 2 }, p5t: [9], hist: { "単語・Part 1の語": [1, 1, 0] }, opt: { mute: false } };
const other = { srs: { "v:stack": { b: 1, d: 7 } }, days: { "2026-11-01": 5 }, p5t: [15], hist: {}, opt: { mute: true } };
const fileOf = (d, o) => JSON.stringify(Object.assign({ app: "toeic-drill", v: 1, at: "x", data: d }, o));

const broken = {
  "JSON でない": "{oops",
  "別のアプリ": fileOf(other, { app: "zzz" }),
  "版が違う": fileOf(other, { v: 9 }),
  "形がおかしい": fileOf({ ...other, srs: { "v:x": { b: "a", d: 1 } } }),
  "大きすぎる": "x".repeat(2000001),
};

for (const [name, text] of Object.entries(broken)) {
  test("壊れたファイル（" + name + "）では何も変わらない", () => {
    const a = loadApp({ storage: { [KEY]: JSON.stringify(mine) } });
    const s0 = JSON.stringify(a.get("S")), st0 = JSON.stringify([...a.store]);
    const r = a.get(`importText(${JSON.stringify(text)})`);
    assert.equal(r.ok, false);
    assert.ok(r.why);
    assert.equal(JSON.stringify(a.get("S")), s0);
    assert.equal(JSON.stringify([...a.store]), st0);
  });
}

test("正しいファイルなら入れ替わり、前の記録が残る", () => {
  const a = loadApp({ storage: { [KEY]: JSON.stringify(mine) } });
  const before = a.store.get(KEY);
  const r = a.get(`importText(${JSON.stringify(fileOf(other))})`);
  assert.equal(r.ok, true);
  assert.deepEqual(a.get("S.srs"), other.srs);
  assert.deepEqual(a.get("S.days"), other.days);
  assert.equal(a.get("S.opt.mute"), true);
  assert.equal(a.store.get(KEY + "-before-import"), before);
  assert.deepEqual(JSON.parse(a.store.get(KEY)).srs, other.srs);
});

test("書き出した記録をそのまま読み込める（復習の予定・弱点・連続記録が元どおり）", () => {
  const a = loadApp({ storage: { [KEY]: JSON.stringify(mine) } });
  const text = a.get("backupText()");
  const b = loadApp();
  assert.equal(b.get(`importText(${JSON.stringify(text)})`).ok, true);
  for (const k of ["srs", "days", "p5t", "hist", "opt"]) assert.deepEqual(b.get("S." + k), a.get("S." + k), k);
  assert.equal(b.get("streak()"), a.get("streak()"));
  assert.deepEqual(b.get("weakCats()"), a.get("weakCats()"));
});

test("ホームから書き出し・読み込みの画面が開く", () => {
  const a = loadApp();
  assert.ok(a.html().includes('id="m-b"'));
  a.el("m-b").onclick();
  assert.match(a.html(), /書き出す/);
  assert.match(a.html(), /type="file"/);
  assert.match(a.html(), /accept="\.json,application\/json"/);
});
