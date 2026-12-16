import test from "node:test"; import assert from "node:assert/strict";
import vm from "node:vm";
import { read } from "./helpers/load.mjs";

const ORIGIN = "https://example.test";
// sw.js を偽の self・caches・fetch の中で読む
function loadSw(init = {}) {
  const stores = new Map(Object.entries(init).map(([k, v]) => [k, new Map(Object.entries(v))]));
  const fetched = [];
  const handlers = {};
  const cacheOf = name => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    const key = r => (typeof r === "string" ? new URL(r, ORIGIN + "/").href : r.url);
    return { match: async r => m.get(key(r)), put: async (r, v) => { m.set(key(r), v); }, addAll: async l => l.forEach(f => m.set(key(f), "file")) };
  };
  const caches = {
    open: async n => cacheOf(n),
    keys: async () => [...stores.keys()],
    delete: async n => stores.delete(n),
    match: async r => { for (const n of stores.keys()) { const v = await cacheOf(n).match(r); if (v) return v; } },
  };
  const res = body => ({ ok: true, body, clone() { return res(body); } });
  const ctx = {
    self: { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting() {}, clients: { claim: async () => {} } },
    caches, location: { origin: ORIGIN }, URL,
    fetch: async r => { const u = typeof r === "string" ? r : r.url; fetched.push(u); return res("net:" + u); },
  };
  vm.createContext(ctx);
  vm.runInContext(read("sw.js"), ctx);
  const version = vm.runInContext("VERSION", ctx);
  const fire = async (type, ev = {}) => {
    let p = null;
    const e = Object.assign({ waitUntil: x => { p = x; }, respondWith: x => { p = x; } }, ev);
    handlers[type](e);
    return p ? await p : undefined;
  };
  const get = url => fire("fetch", { request: { method: "GET", url: ORIGIN + "/" + url } });
  return { stores, fetched, fire, get, version, audioCache: vm.runInContext("AUDIO_CACHE", ctx) };
}

test("sw.js と js/sound.js の音声の保存場所の名前が同じ", () => {
  const s = loadSw();
  assert.equal(s.audioCache, "audio-1");
  assert.match(read("js/sound.js"), /const AUDIO_CACHE="audio-1"/);
});

test("版を上げても、音声の保存場所は消さない（古い版だけ消す）", async () => {
  const s = loadSw({ old: {}, "audio-1": {} });
  s.stores.set(s.version, new Map());
  await s.fire("activate");
  assert.deepEqual([...s.stores.keys()].sort(), ["audio-1", s.version].sort());
});

test("保存済みの音声は取りに行かない", async () => {
  const s = loadSw({ "audio-1": { [ORIGIN + "/audio/x.mp3"]: "saved" } });
  const r = await s.get("audio/x.mp3");
  assert.equal(r, "saved");
  assert.deepEqual(s.fetched, []);
});

test("保存していない音声は取りに行き、音声の保存場所にだけ入れる", async () => {
  const s = loadSw();
  const r = await s.get("audio/y.mp3");
  assert.equal(r.body, "net:" + ORIGIN + "/audio/y.mp3");
  assert.ok(s.stores.get("audio-1").has(ORIGIN + "/audio/y.mp3"));
  assert.ok(!(s.stores.get(s.version) && s.stores.get(s.version).has(ORIGIN + "/audio/y.mp3")));
});

test("wav・m4a も音声として扱う。audio/manifest.js は今までどおり（ネット優先・版の保存場所）", async () => {
  const s = loadSw();
  await s.get("audio/test-tone-1.wav");
  await s.get("audio/z.m4a");
  assert.ok(s.stores.get("audio-1").has(ORIGIN + "/audio/test-tone-1.wav"));
  assert.ok(s.stores.get("audio-1").has(ORIGIN + "/audio/z.m4a"));
  await s.get("audio/manifest.js");
  await new Promise(r => setTimeout(r, 0));
  assert.ok(s.stores.get(s.version).has(ORIGIN + "/audio/manifest.js"));
  assert.ok(!s.stores.get("audio-1").has(ORIGIN + "/audio/manifest.js"));
});

test("index.html は今までどおりネット優先で、版の保存場所に入る", async () => {
  const s = loadSw();
  const r = await s.get("index.html");
  assert.equal(r.body, "net:" + ORIGIN + "/index.html");
  await new Promise(r => setTimeout(r, 0));
  assert.ok(s.stores.get(s.version).has(ORIGIN + "/index.html"));
});
