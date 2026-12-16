import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts, loadApp } from "./helpers/load.mjs";

const a = loadScripts(["js/p5.js"]);
const ok = o => a.get(`p5Ok(${JSON.stringify(o)})`);

test("p5Ok：初めての問題は時間を問わない。2回目からは20秒以内", () => {
  assert.equal(a.get("P5_LIMIT"), 20);
  assert.equal(ok({ sel: 2, a: 2, sec: 35, timeout: false, first: true }), true);
  assert.equal(ok({ sel: 2, a: 2, sec: 21, timeout: false, first: false }), false);
  assert.equal(ok({ sel: 2, a: 2, sec: 20, timeout: false, first: false }), true);
  assert.equal(ok({ sel: -1, a: 2, sec: 0, timeout: true, first: false }), false);
  assert.equal(ok({ sel: -1, a: 2, sec: 3, timeout: false, first: true }), false);
  assert.equal(ok({ sel: 1, a: 2, sec: 3, timeout: false, first: true }), false);
});

// 画面：初めての問題は時間の帯を出さず、遅くても不正解にしない
test("初めての Part 5 の問題で35秒かかっても正解として記録し、結果に「時間は数えません」", () => {
  const t0 = new Date(2026, 11, 17, 8, 0, 0).getTime();
  const app = loadApp({ now: t0 });
  const id = "p5:品詞:0";
  app.run(`show({mode:"p5",ids:[${JSON.stringify(id)}],i:0,ok:0,miss:[]})`);
  assert.doesNotMatch(app.html(), /class="timer"/);
  assert.match(app.html(), /id="elapsed"/);
  app.setNow(t0 + 35000);
  const correct = app.get("P5CUR.a");
  app.run(`P5CUR.done(${correct},false)`);
  assert.equal(app.get(`S.srs[${JSON.stringify(id)}].b`), 1);
  assert.match(app.el("after").innerHTML, /正解 · 35秒（初めての問題なので時間は数えません）/);
});

test("Part 5 の結果に「決まりを見る（ジャンル）」。押すとカードが開き、もう一度押すと閉じる", () => {
  const app = loadApp();
  app.run('show({mode:"p5",ids:["p5:比較:0"],i:0,ok:0,miss:[]})');
  app.run("P5CUR.done(-1,false)");
  const after = app.el("after").innerHTML;
  assert.match(after, /id="rule"/);
  assert.match(after, /決まりを見る（比較）/);
  assert.match(after, /than があれば/);
  const card = app.el("rulecard");
  assert.equal(card.hidden, true);
  app.el("rule").onclick();
  assert.equal(app.el("rulecard").hidden, false);
  app.el("rule").onclick();
  assert.equal(app.el("rulecard").hidden, true);
});

test("どのジャンルでも、答えたあとの結果に「和訳：…」が出る（問題と同じ番号の訳）", () => {
  const app = loadApp();
  app.run('show({mode:"p5",ids:["p5:品詞:0"],i:0,ok:0,miss:[]})');
  app.run("P5CUR.done(-1,false)");
  assert.match(app.el("after").innerHTML, /和訳：機器を操作する前に/);
  for (const t of app.get("P5GENRES")) {
    const b = loadApp();
    b.run(`show({mode:"p5",ids:["p5:${t}:99"],i:0,ok:0,miss:[]})`);
    b.run("P5CUR.done(-1,false)");
    const ja = b.get(`P5JA[${JSON.stringify(t)}][99]`);
    assert.ok(b.el("after").innerHTML.includes("和訳：" + ja), t + " の和訳が出ない");
  }
});

test("2回目の問題は今までどおり20秒の帯があり、21秒なら不正解", () => {
  const t0 = new Date(2026, 11, 17, 8, 0, 0).getTime();
  const id = "p5:品詞:0";
  const app = loadApp({ now: t0, storage: { "toeic-drill-v1": JSON.stringify({ srs: { [id]: { b: 1, d: 1 } }, days: {}, p5t: [], hist: {} }) } });
  app.run(`show({mode:"p5",ids:[${JSON.stringify(id)}],i:0,ok:0,miss:[]})`);
  assert.match(app.html(), /class="timer"/);
  app.setNow(t0 + 21000);
  app.run(`P5CUR.done(P5CUR.a,false)`);
  assert.equal(app.get(`S.srs[${JSON.stringify(id)}].b`), 0);
  assert.match(app.el("after").innerHTML, /20秒超え/);
});
