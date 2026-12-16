import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts } from "./helpers/load.mjs";

const a = loadScripts(["js/backup.js"]);
const parse = t => a.get(`parseBackup(${JSON.stringify(t)})`);
const exp = (s, at) => a.get(`exportBackup(${JSON.stringify(s)},${JSON.stringify(at)})`);
const S = { srs: { "v:lean": { b: 2, d: 1765000000000 }, "p5:品詞:0": { b: 0, d: 5 } }, days: { "2026-12-15": 3 }, p5t: [12.5, 8], hist: { "単語・Part 1の語": [1, 0, 1] }, opt: { mute: true } };
const file = (o) => JSON.stringify(Object.assign({ app: "toeic-drill", v: 1, at: "2026-12-16", data: S }, o));
const why = (t, w) => { const r = parse(t); assert.equal(r.ok, false); assert.equal(r.why, w); };

test("書き出し → 読み込みで元どおり", () => {
  const t = exp(S, "2026-12-16T10:00:00Z");
  const j = JSON.parse(t);
  assert.equal(j.app, "toeic-drill"); assert.equal(j.v, 1); assert.equal(j.at, "2026-12-16T10:00:00Z");
  const r = parse(t);
  assert.equal(r.ok, true);
  assert.deepEqual(r.data, S);
});
test("大きすぎる", () => why("x".repeat(a.get("BACKUP_MAX") + 1), "ファイルが大きすぎます"));
test("JSON でない", () => why("{not json", "JSON として読めません"));
test("別のアプリ", () => why(file({ app: "other" }), "このアプリの記録ではありません"));
test("JSON だがオブジェクトでない", () => why("[1,2]", "このアプリの記録ではありません"));
test("版が違う", () => why(file({ v: 2 }), "記録の版が違います"));
test("srs が無い", () => { const d = { ...S }; delete d.srs; why(file({ data: d }), "記録の形がおかしいです"); });
test("srs の b が文字", () => why(file({ data: { ...S, srs: { "v:x": { b: "2", d: 1 } } } }), "記録の形がおかしいです"));
test("srs の b が範囲外", () => why(file({ data: { ...S, srs: { "v:x": { b: 6, d: 1 } } } }), "記録の形がおかしいです"));
test("days のキーが 12/16", () => why(file({ data: { ...S, days: { "12/16": 3 } } }), "記録の形がおかしいです"));
test("hist が長すぎる・0/1 以外", () => {
  why(file({ data: { ...S, hist: { x: Array(21).fill(1) } } }), "記録の形がおかしいです");
  why(file({ data: { ...S, hist: { x: [2] } } }), "記録の形がおかしいです");
});
test("p5t が数の配列でない", () => why(file({ data: { ...S, p5t: ["a"] } }), "記録の形がおかしいです"));
test("opt がオブジェクトでない", () => why(file({ data: { ...S, opt: 3 } }), "記録の形がおかしいです"));
test("data が無い", () => why(JSON.stringify({ app: "toeic-drill", v: 1 }), "記録の形がおかしいです"));
test("知らないキーは捨てる", () => {
  const r = parse(file({ data: { ...S, zzz: 1 } }));
  assert.equal(r.ok, true);
  assert.equal("zzz" in r.data, false);
});
