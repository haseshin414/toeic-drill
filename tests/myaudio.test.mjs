import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts } from "./helpers/load.mjs";

const a = loadScripts(["js/myaudio.js"]);
const ab = (t, x, y) => a.get(`abNext(${t}, ${x}, ${y})`);

test("abNext：A < B で t が B 以上なら A に戻す。それ以外は null", () => {
  assert.equal(ab(5, 2, 5), 2);      // B ちょうど
  assert.equal(ab(6.2, 2, 5), 2);    // B を過ぎた
  assert.equal(ab(4.9, 2, 5), null); // まだ B の前
  assert.equal(ab(6, null, 5), null); // A が無い
  assert.equal(ab(6, 2, null), null); // B が無い
  assert.equal(ab(6, 5, 5), null);   // A >= B
  assert.equal(ab(9, 7, 5), null);
});

test("fmtBytes：MB・KB で読みやすく", () => {
  assert.equal(a.get("fmtBytes(1.5e6)"), "1.5 MB");
  assert.equal(a.get("fmtBytes(150e6)"), "150 MB");
  assert.equal(a.get("fmtBytes(2048)"), "2 KB");
  assert.equal(a.get("fmtBytes(0)"), "0 KB");
});

test("roomFor：空きが 1.1 倍以上あれば ok、足りなければ残りの量を返す。見積もりが無ければ ok", () => {
  assert.equal(a.get("MY_AUDIO_MAX"), 150e6);
  assert.deepEqual(a.get("roomFor(10e6, {usage: 0, quota: 11e6})"), { ok: true });
  const r = a.get("roomFor(10e6, {usage: 5e6, quota: 10e6})");
  assert.equal(r.ok, false);
  assert.equal(r.left, 5e6);
  assert.deepEqual(a.get("roomFor(10e6, null)"), { ok: true });
});

test("roomNote：足りないときの文（あと◯MB）", () => {
  assert.equal(a.get("roomNote(5e6)"), "保存場所が足りません（あと5 MB）");
});
