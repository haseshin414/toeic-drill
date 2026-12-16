import test from "node:test"; import assert from "node:assert/strict";
import { loadApp } from "./helpers/load.mjs";

const KEY = "toeic-drill-v1";
const rec = o => ({ [KEY]: JSON.stringify(Object.assign({ srs: {}, days: {}, p5t: [], hist: {} }, o)) });
const IPA = /[ɐ-ʯʰ-˿θðŋʃʒæʌɔəɪʊː]/;
const NOW = new Date(2026, 11, 17, 8, 0).getTime();
const offline = { fetch: async () => { throw new Error("offline"); }, Audio: class { play() { return Promise.resolve(); } pause() {} } };
// 確認済みの日を作る（データはすべて ok:0 なので、テストの中だけ 1 にする）
const withOk = (o = {}) => { const a = loadApp({ now: NOW, speech: true, globals: offline, ...o }); a.run("SDAYS[0].ok=1; SDAYS[1].ok=1"); return a; };

test("古い記録（ear なし）でも、耳の基礎は最初から", () => {
  const a = loadApp({ storage: rec({ srs: { "v:lean": { b: 2, d: 5 } } }) });
  assert.deepEqual(a.get("S.ear"), { next: 0, round: 1, last: "", r2: 0 });
  assert.deepEqual(a.get("S.srs"), { "v:lean": { b: 2, d: 5 } });
});

test("耳の基礎の ID は s:組:番号 で、ALL に入り、分類は「耳・組」", () => {
  const a = loadApp();
  const sid = a.get("SID");
  assert.equal(sid.length, a.get("SDAYS.length") * 10);
  assert.equal(sid[0], "s:L と R:0");
  assert.ok(a.get("ALL").includes("s:L と R:9"));
  assert.equal(a.get('cat("s:L と R:3")'), "耳・L と R");
});

test("確認していない日しか無ければ、耳の基礎は出ない", () => {
  const a = loadApp({ now: NOW, speech: true });
  a.el("today").onclick();
  assert.equal(a.get("cur.mode"), "t");
  assert.doesNotMatch(a.html(), /耳の基礎/);
});

test("確認済みの日があれば、今日の5分は耳の基礎から始まり、そのあと5問", async () => {
  const a = withOk();
  a.el("today").onclick();
  const h = a.html();
  assert.match(h, /耳の基礎/);
  assert.match(h, /L と R/);
  assert.doesNotMatch(h, IPA);
  // 聞く → まねる
  a.el("e-next").onclick();
  assert.match(a.html(), /まねる/);
  assert.doesNotMatch(a.html(), IPA);
  // まねるはとばせる → 聞き分け10問
  a.el("e-skip").onclick();
  for (let i = 0; i < 10; i++) {
    const h2 = a.html();
    assert.match(h2, /聞き分け/);
    assert.doesNotMatch(h2, IPA);
    const target = a.get("EAR.qs[EAR.i].target");
    const choices = a.get("EAR.qs[EAR.i].choices");
    // 最初の問題だけわざと間違える
    const k = i === 0 ? 1 - choices.indexOf(target) : choices.indexOf(target);
    a.el("e" + k).onclick();
  }
  assert.equal(a.get('Object.keys(S.srs).filter(id=>id.startsWith("s:L と R:")).length'), 10);
  // 間違えた組を聞き直すボタン → 単語3つ
  assert.match(a.html(), /聞き直す/);
  a.el("e-next").onclick();
  assert.match(a.html(), /arrive/);
  assert.doesNotMatch(a.html(), IPA);
  a.el("e-done").onclick();
  assert.equal(a.get("S.ear.next"), 1);
  assert.equal(a.get("S.ear.last"), "2026-12-17");
  assert.equal(a.get("cur.mode"), "t");
  assert.equal(a.get("cur.ids.length"), a.get("TODAY_MIX.withEar"));
  // 同じ日にもう一度 → 耳の基礎は出ない
  a.run("home()");
  a.el("today").onclick();
  assert.equal(a.get("EAR"), null);
  assert.equal(a.get("cur.ids.length"), 12);
});

test("音オフなら耳の基礎は出ず、今日の5分に s: も入らない", () => {
  const a = withOk({ storage: rec({ opt: { mute: true }, srs: { "s:L と R:0": { b: 0, d: 1 } } }) });
  a.el("today").onclick();
  assert.doesNotMatch(a.html(), /耳の基礎/);
  assert.equal(a.get('todayIds(false).filter(x=>x.startsWith("s:")).length'), 0);
});

test("音オンなら、確認済みの日の復習の時期が来た問題は今日の5分に入る。未確認の日・未学習は入らない", () => {
  const srs = { "s:L と R:0": { b: 0, d: 1 }, "s:N と NG:0": { b: 0, d: 1 } };
  const a = withOk({ storage: rec({ srs, ear: { next: 2, round: 1, last: "2026-12-17", r2: 0 } }) });
  const ids = a.get("todayIds(false)");
  assert.ok(ids.includes("s:L と R:0"));
  assert.ok(!ids.includes("s:N と NG:0"));
  assert.equal(ids.filter(x => x.startsWith("s:")).length, 1);
  // 1問の聞き分けとして出せる
  a.run('show({mode:"t",ids:["s:L と R:0"],i:0,ok:0,miss:[]})');
  assert.match(a.html(), /聞き分け/);
  assert.doesNotMatch(a.html(), IPA);
});

test("今日は面倒：耳の基礎の「聞く」と「まねる」だけ → 易しい復習3問。耳の基礎は終わりにしない", () => {
  const a = withOk();
  a.el("lazy").onclick();
  assert.match(a.html(), /耳の基礎/);
  a.el("e-next").onclick();
  assert.match(a.html(), /まねる/);
  a.el("e-skip").onclick();
  assert.equal(a.get("cur.mode"), "lazy");
  assert.equal(a.get("cur.ids.length"), 3);
  assert.equal(a.get("S.ear.next"), 0);
});

test("まねるは15秒で自動で次へ", () => {
  const a = withOk();
  a.el("today").onclick();
  a.el("e-next").onclick();
  const t = a.timers.filter(x => x.ms === 15000);
  assert.equal(t.length, 1);
  t[0].f();
  assert.match(a.html(), /聞き分け/);
});

test("耳の基礎の一覧：全部の日が出て、未確認の印がある。発音記号は無い", () => {
  const a = loadApp({ speech: true });
  assert.ok(a.html().includes('id="m-s"'));
  a.el("m-s").onclick();
  const h = a.html();
  for (const g of a.get("SDAYS.map(d=>d.g)")) assert.ok(h.includes(g.replace(/'/g, "&#39;")), g);
  assert.match(h, /未確認/);
  assert.doesNotMatch(h, IPA);
});

test("一覧の組をタップすると、女性・男性の声で2語を鳴らす", async () => {
  const a = loadApp({ speech: true, globals: offline, voices: [{ name: "Samantha", lang: "en-US" }, { name: "Aaron", lang: "en-US" }] });
  a.el("m-s").onclick();
  a.run("globalThis.played=[]; const pc=playClip; playClip=(k,o)=>{played.push(k);return Promise.resolve('none')}");
  await a.el("p0-0").onclick();
  await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(a.get("played"), ["s:light:f:n", "s:right:f:n", "s:light:m:n", "s:right:m:n"]);
});

test("先読みは耳の基礎の今日＋2日分（ファイルがあるものだけ）と試しの音", () => {
  const a = withOk();
  a.run('AUDIO["s:light:f:n"]="audio/s/light-f.mp3"; AUDIO["s:west:f:n"]="audio/s/west-f.mp3"');
  const w = a.get("audioWanted()");
  assert.ok(w.includes("audio/test-tone-1.wav"));
  assert.ok(w.includes("audio/s/light-f.mp3"));
  assert.ok(!w.includes("audio/s/west-f.mp3"));
});
