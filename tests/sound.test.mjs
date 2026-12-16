import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts } from "./helpers/load.mjs";

const plan = (a, key, o) => a.get(`clipPlan(${JSON.stringify(key)},${JSON.stringify(o)})`);

test("clipPlan：音オフ／ファイルあり／読み上げで代わり／どちらも無し", () => {
  const a = loadScripts(["js/sound.js"]);
  const audio = { "w:light:f": "audio/s/light.mp3" };
  assert.deepEqual(plan(a, "w:light:f", { text: "light", mute: true, audio, canSpeak: true }), { how: "none", why: "音オフ" });
  assert.deepEqual(plan(a, "w:light:f", { text: "light", mute: false, audio, canSpeak: true }), { how: "file", src: "audio/s/light.mp3" });
  assert.deepEqual(plan(a, "w:right:f", { text: "right", mute: false, audio, canSpeak: true }), { how: "speech", text: "right" });
  assert.deepEqual(plan(a, "w:right:f", { text: "right", mute: false, audio, canSpeak: false }), { how: "none", why: "この端末では音を出せません" });
  assert.deepEqual(plan(a, "w:right:f", { mute: false, audio, canSpeak: true }), { how: "none", why: "この端末では音を出せません" });
});

test("speechVoice：女性・男性の声を選び、無ければ反対の声", () => {
  const a = loadScripts(["js/sound.js"]);
  const vs = [{ name: "Kyoko", lang: "ja-JP" }, { name: "Samantha", lang: "en-US" }, { name: "Aaron", lang: "en-US" }];
  const pick = (v, g) => a.get(`speechVoice(${JSON.stringify(v)},${JSON.stringify(g)})`);
  assert.equal(pick(vs, "f").name, "Samantha");
  assert.equal(pick(vs, "m").name, "Aaron");
  assert.equal(pick(vs.slice(0, 2), "m").name, "Samantha");
  assert.equal(pick([{ name: "Kyoko", lang: "ja-JP" }, { name: "Daniel", lang: "en-GB" }, { name: "Rishi", lang: "en-IN" }], "f").name, "Daniel");
  assert.equal(pick([{ name: "Kyoko", lang: "ja-JP" }], "f"), undefined);
  // 2人目の女性・男性（f2・m2）は、合う声の2つ目。無ければ1つ目
  const many = [{ name: "Samantha", lang: "en-US" }, { name: "Ava", lang: "en-US" }, { name: "Aaron", lang: "en-US" }, { name: "Daniel", lang: "en-GB" }];
  assert.equal(pick(many, "f2").name, "Ava");
  assert.equal(pick(many, "m2").name, "Daniel");
  assert.equal(pick(vs, "m2").name, "Aaron");
});

const fakes = (o = {}) => ({
  fetch: async () => { if (o.fetchFails) throw new Error("offline"); return { ok: true, blob: async () => ({}) }; },
  Audio: class { play() { return o.playFails ? Promise.reject(new Error("NotAllowedError")) : Promise.resolve(); } pause() {} },
});

test("ファイルが取れなければ読み上げに切り替える", async () => {
  const a = loadScripts(["audio/manifest.js", "js/sound.js"], { speech: true, globals: fakes({ fetchFails: true }) });
  const how = await a.run(`playClip("test:tone",{text:"This is a sound test."})`);
  assert.equal(how, "speech");
  assert.deepEqual(a.spoken, ["This is a sound test."]);
});

test("再生できず、読み上げの文も無ければ、理由を1回知らせて先へ進む", async () => {
  const a = loadScripts(["audio/manifest.js", "js/sound.js"], { speech: true, globals: fakes({ playFails: true }) });
  a.run("globalThis.errs=[]; onSoundError=m=>errs.push(m)");
  const how = await a.run(`playClip("test:tone")`);
  assert.equal(how, "none");
  assert.deepEqual(a.get("errs"), ["音が出ませんでした。音量・消音スイッチ・イヤホンを確かめてください"]);
});

test("ファイルがあれば MP3 で鳴らす（速さを指定できる）", async () => {
  const a = loadScripts(["audio/manifest.js", "js/sound.js"], { speech: true, globals: fakes() });
  const how = await a.run(`playClip("test:tone",{text:"x",rate:0.8})`);
  assert.equal(how, "file");
  assert.deepEqual(a.spoken, []);
  assert.equal(a.get("clipEl.playbackRate"), 0.8);
  assert.equal(a.get("clipEl.preservesPitch"), true);
});

test("speechRate は読み上げのときだけ使う（MP3 は速さごとに別のファイルなので等速）", async () => {
  const a = loadScripts(["audio/manifest.js", "js/sound.js"], { speech: true, globals: fakes() });
  assert.equal(await a.run(`playClip("test:tone",{text:"x",speechRate:0.6})`), "file");
  assert.equal(a.get("clipEl.playbackRate"), 1);
  const b = loadScripts(["audio/manifest.js", "js/sound.js"], { speech: true, globals: { ...fakes({ fetchFails: true }), SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } } } });
  b.run("globalThis.rates=[]; const sp=speechSynthesis.speak; speechSynthesis.speak=u=>{rates.push(u.rate);sp(u)}");
  assert.equal(await b.run(`playClip("test:tone",{text:"x",speechRate:0.6})`), "speech");
  assert.deepEqual(b.get("rates"), [0.6]);
});

test("音オフなら何も鳴らさず、知らせもしない", async () => {
  const a = loadScripts(["audio/manifest.js", "js/sound.js"], { speech: true, globals: fakes() });
  a.run("globalThis.errs=[]; onSoundError=m=>errs.push(m); soundMuted=()=>true");
  assert.equal(await a.run(`playClip("test:tone",{text:"x"})`), "none");
  assert.deepEqual(a.spoken, []); assert.deepEqual(a.get("errs"), []);
});

test("prefetchAudio：保存場所に無いものだけ取りに行く", async () => {
  const store = new Map([["audio/a.mp3", 1]]);
  const got = [];
  const a = loadScripts(["js/sound.js"], { globals: {
    caches: { open: async () => ({ match: async k => store.get(k), put: async (k, v) => { store.set(k, v); } }) },
    fetch: async u => { got.push(u); return { ok: true }; },
  } });
  const r = await a.run(`prefetchAudio(["audio/a.mp3","audio/b.mp3"])`);
  assert.deepEqual({ ...r }, { have: 2, total: 2 });
  assert.deepEqual(got, ["audio/b.mp3"]);
  const s = await a.run(`offlineStatus(["audio/a.mp3","audio/b.mp3","audio/c.mp3"])`);
  assert.deepEqual({ ...s }, { have: 2, total: 3 });
});
