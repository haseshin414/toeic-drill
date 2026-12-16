import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";
test("アプリを読み込むとホームが出る", () => {
  const a = loadApp();
  assert.match(a.html(), /TOEICすき間ドリル/);
  assert.equal(a.get("ALL.length"), a.get("VID.length+P5ID.length+P2ID.length+CID.length+SID.length+R7ID.length+LID.length+P2HID.length"));
});
