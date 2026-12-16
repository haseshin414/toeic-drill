import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const rec = o => ({ [KEY]: JSON.stringify(Object.assign({ srs: {}, days: {}, p5t: [], hist: {} }, o)) });
const spy = a => a.run("globalThis.played=[]; playClip=(k,o)=>{played.push([k,o&&o.voice]);return Promise.resolve('none')}");

test("型当ての ID は p2h:番号。分類は Part 2 本体と別（「Part 2 型当て・型」）", () => {
  const a = loadApp();
  assert.equal(a.get("P2HID.length"), 30);
  assert.ok(a.get('ALL.includes("p2h:29")'));
  assert.equal(a.get('cat("p2h:0")'), "Part 2 型当て・疑問詞");
  assert.equal(a.get('cat("p2:0")'), "Part 2・疑問詞");
  assert.equal(a.get('idText("p2h:12")'), "Why don't we");
  assert.ok(a.get("NEEDS_SOUND").includes("p2h"));
});

test("型当て：最初の数語だけを鳴らし、6つの型のボタンから選ぶ", async () => {
  const a = loadApp({ speech: true });
  spy(a);
  assert.match(a.html(), /id="m-2h"/);
  a.run('show({mode:"p2h",ids:["p2h:12"],i:0,ok:0,miss:[]})');
  const h = a.html();
  for (let k = 0; k < 6; k++) assert.match(h, new RegExp(`id="t${k}"`));
  assert.doesNotMatch(h, /Why don&#39;t we/, "答える前に文字は出さない");
  await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(a.get("played")[0], ["p2h:12:f", "f"]);
  a.el("t" + a.get('P2TYPES.indexOf("依頼・提案")')).onclick();
  assert.equal(a.get('S.srs["p2h:12"].b'), 1);
  assert.match(a.el("after").innerHTML, /Why don&#39;t we/);
});

test("Part 2：問いは男性・応答は女性の声でキーを頼み、足した問題は結果に和訳を出す", async () => {
  const a = loadApp({ speech: true });
  spy(a);
  a.run('show({mode:"p2",ids:["p2:30"],i:0,ok:0,miss:[]})');
  a.el("play").onclick();
  await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(a.get("played").slice(0, 2), [["p2:30:q", "m"], ["p2:30:c", "f"]]);
  a.run("document.querySelectorAll");
  a.run("P2CUR.done(0)");
  assert.match(a.el("after").innerHTML, /和訳：余ったいすはどこに置きましたか/);
  const b = loadApp({ speech: true });
  b.run('show({mode:"p2",ids:["p2:0"],i:0,ok:0,miss:[]})');
  b.run("P2CUR.done(0)");
  assert.doesNotMatch(b.el("after").innerHTML, /和訳：/);
});

test("音オフなら型当ては今日の5分に入らない", () => {
  const a = loadApp({ storage: rec({ opt: { mute: true } }) });
  a.run('ALL.filter(id=>!id.startsWith("p2h:")).forEach(id=>S.srs[id]={b:3,d:Date.now()+1e10})');
  assert.equal(a.get('todayIds(false).filter(x=>x.startsWith("p2h:")).length'), 0);
  const b = loadApp();
  b.run('ALL.filter(id=>!id.startsWith("p2h:")).forEach(id=>S.srs[id]={b:3,d:Date.now()+1e10})');
  assert.ok(b.get('todayIds(false).filter(x=>x.startsWith("p2h:")).length') > 0);
});
