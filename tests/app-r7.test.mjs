import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

test("段取りドリルの ID は r7:種類:番号 で ALL に入り、分類は「段取り・種類」", () => {
  const a = loadApp();
  const ids = a.get("R7ID");
  assert.equal(ids.length, 30);
  assert.ok(ids.includes("r7:照合:0") && ids.includes("r7:先読み:9") && ids.includes("r7:言い換え:9"));
  assert.ok(a.get('ALL.includes("r7:照合:0")'));
  assert.equal(a.get('cat("r7:照合:3")'), "段取り・照合");
  assert.equal(a.get('idText("r7:言い換え:0")'), "Your order has been shipped.");
});

test("ホームから段取りドリルが始まる", () => {
  const a = loadApp();
  assert.match(a.html(), /id="m-r"/);
  a.el("m-r").onclick();
  assert.equal(a.get("cur.mode"), "r7");
  assert.ok(a.get("cur.ids").every(id => id.startsWith("r7:")));
});

test("照合ミニ：2つの文書を縦に並べ、答えたあとに根拠の場所を2つ示す", () => {
  const a = loadApp();
  a.run('show({mode:"r7",ids:["r7:照合:0"],i:0,ok:0,miss:[]})');
  const h = a.html();
  assert.match(h, /Room B: up to 10 people/);
  assert.match(h, /I&#39;d like to book Room B/);
  assert.equal((h.match(/class="doc"/g) || []).length, 2);
  a.run("R7CUR.done(R7CUR.a)");
  const after = a.el("after").innerHTML;
  assert.match(after, /文書1の3行目/);
  assert.match(after, /文書2の2行目/);
  assert.match(after, /会議室 B には/);
  assert.equal(a.get('S.srs["r7:照合:0"].b'), 1);
});

test("段取りドリルは今日の5分の新しい問題にも交互に入る", () => {
  const a = loadApp();
  a.run("FRESH_ORDER.length");
  assert.ok(a.get("FRESH_ORDER").includes("r7"));
  // 単語・コア・Part 5・Part 2 を全部解いた状態 → 新しい問題は r7 から
  a.run('ALL.filter(id=>!id.startsWith("r7:")&&!id.startsWith("s:")).forEach(id=>S.srs[id]={b:3,d:Date.now()+1e10})');
  const ids = a.get("todayIds(false)");
  assert.ok(ids.some(id => id.startsWith("r7:")));
});
