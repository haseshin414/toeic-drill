import test from "node:test"; import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { appScripts, read, ROOT } from "./helpers/load.mjs";

export const EXPECTED_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self' blob:; manifest-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'";

const swFiles = () => JSON.parse(read("sw.js").match(/const FILES = (\[[^\]]*\])/)[1]);
const html = read("index.html");

test("index.html の script と sw.js の FILES の .js が同じ順で一致", () => {
  assert.deepEqual(swFiles().filter(f => f.endsWith(".js")), appScripts());
});

test("FILES のファイルがすべてある", () => {
  for (const f of swFiles()) if (f !== "./") assert.ok(existsSync(join(ROOT, f)), f);
});

test("CSP が決めた値と一致", () => {
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(csp, EXPECTED_CSP);
});

test("media-src に data:・外のサイト・* が無い", () => {
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  const m = csp.split(";").map(s => s.trim()).find(s => s.startsWith("media-src"));
  assert.ok(m, "media-src がある");
  assert.doesNotMatch(m, /data:|http|\*/);
});

test("audio/ の音声ファイルは FILES に入れない（manifest.js だけ）", () => {
  const a = swFiles().filter(f => f.startsWith("audio/"));
  assert.ok(a.every(f => f === "audio/manifest.js"), a.join(","));
});

test("index.html に style 属性・インラインスクリプト・on〜= が無い", () => {
  assert.doesNotMatch(html, / style=/);
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)[^>]*>/);
  assert.doesNotMatch(html, / on[a-z]+=/);
});

test("マイ音声（js/myaudio.js）はどこにも送らない：fetch・XMLHttpRequest・sendBeacon が無い", () => {
  const s = read("js/myaudio.js");
  assert.doesNotMatch(s, /fetch\(|XMLHttpRequest|sendBeacon/);
});

test("本体のファイルに外部の URL が無い", () => {
  const js = existsSync(join(ROOT, "js")) ? readdirSync(join(ROOT, "js")).filter(f => f.endsWith(".js")).map(f => "js/" + f) : [];
  for (const f of ["index.html", "app.js", "sw.js", "app.css", ...js]) {
    assert.doesNotMatch(read(f), /https?:\/\//, f);
  }
});
