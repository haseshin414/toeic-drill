import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const T0 = new Date(2026, 11, 17, 8, 0, 0).getTime();

test("上限時間セット：Part 5 から10問・全体で200秒。1問ごとの20秒の帯は出さない", () => {
  const a = loadApp({ now: T0 });
  a.run('run("p5x")');
  assert.equal(a.get("cur.mode"), "p5x");
  assert.equal(a.get("cur.ids.length"), 10);
  assert.ok(a.get("cur.ids").every(id => id.startsWith("p5:")));
  assert.doesNotMatch(a.html(), /class="timer"/);
  assert.match(a.html(), /残り 200 秒/);
});

test("時間が来たら、答えていない問題は「捨てた」として記録しない", () => {
  const a = loadApp({ now: T0 });
  a.run('run("p5x")');
  const ids = a.get("cur.ids");
  for (let i = 0; i < 3; i++) {
    a.setNow(T0 + (i + 1) * 30000);
    a.run("P5CUR.done(P5CUR.a,false)");
    if (i < 2) a.el("next").onclick();
  }
  a.setNow(T0 + 200000);
  a.run("endSet(cur)");
  const srs = a.get("S.srs");
  assert.deepEqual(ids.slice(0, 3).map(id => !!srs[id]), [true, true, true]);
  assert.deepEqual(ids.slice(3).filter(id => srs[id]), []);
  assert.match(a.html(), /捨てた 7 問/);
});

test("セットの中では、2回目の問題でも21秒かかった正解は正解（全体の時間で練習する）", () => {
  const a = loadApp({ now: T0 });
  a.run('run("p5x")');
  const id = a.get("cur.ids[0]");
  a.run(`S.srs[${JSON.stringify(id)}]={b:1,d:1}`);
  a.run("show(cur)");
  a.setNow(T0 + 21000);
  a.run("P5CUR.done(P5CUR.a,false)");
  assert.equal(a.get(`S.srs[${JSON.stringify(id)}].b`), 2);
});

test("Part 5 のジャンル選びの画面に「上限時間セット（10問・200秒）」", () => {
  const a = loadApp();
  a.run("p5menu()");
  assert.match(a.html(), /上限時間セット（10問・200秒）/);
  a.el("p5x").onclick();
  assert.equal(a.get("cur.mode"), "p5x");
});
