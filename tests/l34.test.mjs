import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts } from "./helpers/load.mjs";

const a = loadScripts(["js/l34.js"]);
const J = JSON.stringify;

test("chipsFor：語に分け、句読点は前の語に付けたまま並べ替える", () => {
  const r = a.get(`chipsFor("I'll send it, okay?",()=>0.3)`);
  assert.deepEqual([...r].sort(), ["I'll", "send", "it,", "okay?"].sort());
  assert.equal(r.length, 4);
});

test("chipsOk：正しい順なら true。大文字小文字・句読点の違いは無視。1語入れ替えで false", () => {
  const line = "I'll send it, okay?";
  assert.equal(a.get(`chipsOk(${J(["I'll", "send", "it,", "okay?"])},${J(line)})`), true);
  assert.equal(a.get(`chipsOk(${J(["i'll", "SEND", "it", "okay"])},${J(line)})`), true);
  assert.equal(a.get(`chipsOk(${J(["send", "I'll", "it,", "okay?"])},${J(line)})`), false);
  assert.equal(a.get(`chipsOk(${J(["I'll", "send", "it,"])},${J(line)})`), false);
});

test("l34Clips：行ごとのキーと声", () => {
  const set = { sp: { W: "f", M: "m" }, lines: [["W", "Hello."], ["M", "Hi there."]] };
  const r = a.get(`l34Clips("会話",0,${J(set)},0.8)`);
  assert.deepEqual(r, [
    { key: "l:会話:0:0:f", text: "Hello.", voice: "f", rate: 0.8 },
    { key: "l:会話:0:1:m", text: "Hi there.", voice: "m", rate: 0.8 },
  ]);
});
