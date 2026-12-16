import test from "node:test"; import assert from "node:assert/strict";
import { loadApp, appScripts } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const offline = { fetch: async () => { throw new Error("offline"); }, Audio: class { play() { return Promise.resolve(); } pause() {} } };

test("js/sound.js を app.js より前に読む", () => {
  const s = appScripts();
  assert.ok(s.includes("js/sound.js"));
  assert.ok(s.indexOf("js/sound.js") < s.indexOf("app.js"));
});

test("ホームに「音のテスト」とオフライン用の音声の保存状況がある", async () => {
  const a = loadApp({ speech: true, globals: offline });
  assert.match(a.html(), /id="snd-test"/);
  assert.match(a.html(), /id="offline"/);
  await a.el("snd-test").onclick();
  assert.deepEqual(a.spoken, ["This is a sound test."]);
});

test("鳴らせなかったときは画面下に知らせ（toast）を出す", () => {
  const a = loadApp();
  a.run('onSoundError("音が出ませんでした")');
  const texts = a.run("document.body.children.map(c=>c.textContent)");
  assert.ok(texts.includes("音が出ませんでした"));
  assert.ok(a.run("document.body.children.some(c=>c.className&&c.className.includes('toast'))"));
});

test("音オフは再生の部品にも伝わる", () => {
  const a = loadApp({ storage: { [KEY]: JSON.stringify({ srs: {}, days: {}, p5t: [], hist: {}, opt: { mute: true } }) } });
  assert.equal(a.get("soundMuted()"), true);
  const b = loadApp();
  assert.equal(b.get("soundMuted()"), false);
});

test("最初のタップで iPhone の自動再生の制限を解く（1回だけ）", () => {
  const a = loadApp();
  const l = a.run("document.listeners.filter(x=>x.type==='click')");
  assert.equal(l.length, 1);
  assert.equal(l[0].fn, a.run("unlockAudio"));
  assert.equal(l[0].o.once, true);
});

test("画面を切り替えると再生中の音を止める（stopAll → stopClip）", () => {
  const a = loadApp();
  a.run("globalThis.nStop=0; stopClip=()=>{nStop++}");
  a.run("home()");
  assert.ok(a.get("nStop") >= 1);
});
