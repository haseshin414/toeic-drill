import test from "node:test"; import assert from "node:assert/strict";
import { loadApp, read } from "./helpers/load.mjs";
import { idTexts } from "./helpers/ids.mjs";

test("基準の ID が今もあり、問題文が同じ（既存の問題を書き換えていない）", () => {
  const base = JSON.parse(read("tests/fixtures/ids.json"));
  const now = idTexts(loadApp());
  const missing = [], changed = [];
  for (const [id, s] of Object.entries(base)) {
    if (!(id in now)) missing.push(id); else if (now[id] !== s) changed.push(id);
  }
  assert.deepEqual(missing, [], "消えた ID");
  assert.deepEqual(changed, [], "問題文が変わった ID");
});
