import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

// IndexedDB は Node に無いので、一覧の関数だけ差し替えて画面を確かめる
const withList = a => a.run(`myAudioList=async()=>[{id:"m1",name:"<b>my</b> talk.m4a",size:1.5e6,added:"2026-12-16T00:00:00Z"}]`);

test("ホームに「マイ音声」があり、画面に取り込み（audio/*）と注意書きが出る", async () => {
  const a = loadApp();
  withList(a);
  assert.match(a.html(), /id="m-my"/);
  await a.el("m-my").onclick();
  const h = a.html();
  assert.match(h, /accept="audio\/\*"/);
  assert.match(h, /どこにも送りません/);
  assert.match(h, /&lt;b&gt;my&lt;\/b&gt; talk\.m4a/); // 名前は esc() を通す
  assert.match(h, /1\.5 MB/);
  assert.match(h, /id="my-play-0"/);
  assert.match(h, /id="my-del-0"/);
});

test("マイ音声は記録（S）に何も足さない", async () => {
  const a = loadApp();
  withList(a);
  const before = JSON.stringify(Object.keys(a.get("S")).sort());
  await a.el("m-my").onclick();
  assert.equal(JSON.stringify(Object.keys(a.get("S")).sort()), before);
});

test("再生の画面：速さ 0.8／1.0 と A・B のボタン", async () => {
  const a = loadApp();
  withList(a);
  a.run(`myAudioGet=async()=>({size:1})`);
  await a.el("m-my").onclick();
  await a.el("my-play-0").onclick();
  const h = a.html();
  assert.match(h, /id="my-r08"/);
  assert.match(h, /id="my-r10"/);
  assert.match(h, /id="my-a"/);
  assert.match(h, /id="my-b"/);
  assert.match(h, /id="my-ab-clear"/);
});
