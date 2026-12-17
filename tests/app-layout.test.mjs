import test from "node:test"; import assert from "node:assert/strict";
import { loadApp, read } from "./helpers/load.mjs";

// レイアウト（docs/design-layout-2026-12-17.md）：ホームの見出し・ボトムナビ・長い一覧の手がかり
const GROUPS = [["g-base", "基礎"], ["g-part", "Part 別"], ["g-look", "見る・聞く"], ["g-tool", "道具"]];
// 見出しの区間（その <details から次の </details> まで）
const section = (h, id) => { const s = h.indexOf(`id="${id}"`); return h.slice(s, h.indexOf("</details>", s)); };

test("ホームの見出しは 基礎→Part 別→見る・聞く→道具 の順で、今日の5分より後", () => {
  const h = loadApp().html();
  const pos = GROUPS.map(([id]) => h.indexOf(`<details class="grp" id="${id}"`));
  assert.ok(pos.every(p => p > 0), "4つの見出しがある");
  assert.ok(h.indexOf('id="today"') < pos[0]);
  assert.deepEqual([...pos].sort((a, b) => a - b), pos);
  for (const [id, name] of GROUPS) assert.ok(section(h, id).includes(name), name);
});

test("ホームの見出しは、初めは全部閉じている", () => {
  assert.doesNotMatch(loadApp().html(), /<details[^>]* open/);
});

test("見出しの中身：基礎／Part 別／見る・聞く／道具", () => {
  const h = loadApp().html();
  const has = (id, list) => list.forEach(x => assert.ok(section(h, id).includes(`id="${x}"`), `${id} に ${x}`));
  has("g-base", ["m-v", "m-c"]);
  has("g-part", ["m-5", "m-2", "m-2h", "m-l", "m-r"]);
  has("g-look", ["m-z", "m-s", "m-my"]);
  has("g-tool", ["m-b", "snd-test", "offline"]);
});

test("開いた見出しは、音のオン／オフで描き直しても開いたまま", () => {
  const a = loadApp();
  const g = a.el("g-part"); g.open = true; g.ontoggle();
  a.el("mute").onclick();
  assert.match(a.html(), /id="g-part" open/);
  assert.doesNotMatch(a.html(), /id="g-base" open/);
});

test("基礎と Part 別の見出しに、復習の時期が来た数が出る", () => {
  const KEY = "toeic-drill-v1";
  const storage = { [KEY]: JSON.stringify({ srs: { "p5:品詞:0": { b: 1, d: 1e12 }, "p5:品詞:1": { b: 1, d: 1e12 } }, days: {}, p5t: [], hist: {} }) };
  const h = loadApp({ storage }).html();
  assert.match(section(h, "g-part"), /復習 2/);
  assert.doesNotMatch(section(h, "g-base"), /復習/);
});

// ---------- ボトムナビ・現在地のハイライト ----------
const NAV_IDS = ["nav-home", "nav-zukan", "nav-ear", "nav-my"];
// 今の画面のナビで aria-current="page" が付いているボタンの id（ナビが無ければ null）
const current = h => {
  if (!h.includes('class="bnav"')) return null;
  const on = NAV_IDS.filter(id => new RegExp(`id="${id}"[^>]*aria-current="page"`).test(h));
  assert.equal(on.length, 1, "現在地はちょうど1つ");
  return on[0];
};
const withList = a => a.run(`myAudioList=async()=>[]`);
const offline = { fetch: async () => { throw new Error("offline"); }, Audio: class { play() { return Promise.resolve(); } pause() {} } };

test("ホームにボトムナビがあり、4つの行き先のうちホームが現在地", () => {
  const h = loadApp().html();
  NAV_IDS.forEach(id => assert.ok(h.includes(`id="${id}"`), id));
  assert.equal(current(h), "nav-home");
  assert.match(h, /<nav class="bnav" aria-label="主な移動">/);
});

test("ナビの各ボタンで行き先へ移り、現在地が変わる", async () => {
  const a = loadApp({ speech: true, globals: offline });
  withList(a);
  a.el("nav-zukan").onclick();
  assert.match(a.html(), /コアの図鑑/); assert.equal(current(a.html()), "nav-zukan");
  a.el("nav-ear").onclick();
  assert.match(a.html(), /耳の基礎の一覧/); assert.equal(current(a.html()), "nav-ear");
  await a.el("nav-my").onclick();
  assert.match(a.html(), /マイ音声/); assert.equal(current(a.html()), "nav-my");
  a.el("nav-home").onclick();
  assert.match(a.html(), /id="today"/); assert.equal(current(a.html()), "nav-home");
});

test("図鑑の奥（語の一覧・1語のページ）も現在地は「コア図鑑」。Part 5・コアの選び・記録は「ホーム」", () => {
  const a = loadApp();
  a.run('coregroup("前置詞")'); assert.equal(current(a.html()), "nav-zukan");
  a.run('coreword("at")'); assert.equal(current(a.html()), "nav-zukan");
  a.run("p5menu()"); assert.equal(current(a.html()), "nav-home");
  a.run("coremenu(false)"); assert.equal(current(a.html()), "nav-home");
  a.run("backupScreen()"); assert.equal(current(a.html()), "nav-home");
});

test("演習中はボトムナビが出ない（単語・Part 5・コア・段取り・耳の基礎の流れ）", () => {
  for (const m of ["v", "p5", "c", "r7"]) {
    const a = loadApp(); a.run(`run("${m}")`);
    assert.equal(a.get("cur.mode"), m);
    assert.doesNotMatch(a.html(), /class="bnav"/, m);
  }
  const e = loadApp({ speech: true, globals: offline });
  e.run("SDAYS[0].ok=1"); e.el("today").onclick();
  assert.match(e.html(), /耳の基礎/);
  assert.doesNotMatch(e.html(), /class="bnav"/);
});

test("結果の画面にはボトムナビが出る", () => {
  const a = loadApp();
  a.run('summary({mode:"v",ids:["v:x"],ok:0,miss:[],i:1})');
  assert.equal(current(a.html()), "nav-home");
});

test("CSS：ナビは画面下に固定・safe-area・44px 以上。本文と知らせ（toast）がナビに隠れない", () => {
  const css = read("app.css");
  const rule = sel => { const m = css.match(new RegExp(sel.replace(/[.()>]/g, "\\$&") + "\\{([^}]*)\\}")); return m ? m[1] : ""; };
  assert.match(rule(".bnav"), /position:fixed/);
  assert.match(rule(".bnav"), /env\(safe-area-inset-bottom/);
  const mh = rule(".bn").match(/min-height:(\d+)px/);
  assert.ok(mh && +mh[1] >= 44, ".bn の min-height");
  assert.match(rule(".wrap:has(>.bnav)"), /padding-bottom/);
  assert.match(rule("body:has(.bnav) .toast"), /bottom/);
});

// ---------- 長い一覧：スクロールスパイ（段階チップの帯）・スムーズスクロール・トップへ戻る ----------
test("耳の一覧：段階チップの帯（sticky）があり、段階ごとに飛び先がある", () => {
  const a = loadApp({ speech: true });
  a.run("earList()");
  const h = a.html(), n = a.get("SBANK.length");
  assert.match(h, /<nav class="stagebar" aria-label="段階へ移動">/);
  for (let i = 0; i < n; i++) {
    assert.ok(h.includes(`id="sj-${i}"`), `チップ ${i}`);
    assert.ok(h.includes(`id="st-${i}"`), `段階 ${i}`);
  }
  assert.ok(h.indexOf('class="stagebar"') < h.indexOf('id="st-0"'), "帯は一覧より上");
});

test("段階チップを押すと、その段階へ移る（IntersectionObserver・matchMedia が無い環境でも落ちない）", () => {
  const a = loadApp({ speech: true });
  a.run("globalThis.jumped=[]; earList();");
  a.run('document.getElementById("st-1").scrollIntoView=o=>jumped.push(o.behavior)');
  a.el("sj-1").onclick();
  assert.deepEqual(a.get("jumped"), ["auto"]);
});

test("動きを減らす設定でなければ、なめらかに移る", () => {
  const a = loadApp({ speech: true, globals: { matchMedia: q => ({ matches: false, media: q }) } });
  a.run("globalThis.jumped=[]; earList();");
  a.run('document.getElementById("st-2").scrollIntoView=o=>jumped.push(o.behavior)');
  a.el("sj-2").onclick();
  assert.deepEqual(a.get("jumped"), ["smooth"]);
  const r = loadApp({ speech: true, globals: { matchMedia: q => ({ matches: /reduce/.test(q), media: q }) } });
  r.run("globalThis.jumped=[]; earList();");
  r.run('document.getElementById("st-2").scrollIntoView=o=>jumped.push(o.behavior)');
  r.el("sj-2").onclick();
  assert.deepEqual(r.get("jumped"), ["auto"]);
});

test("スクロールスパイ：見えている段階のうち一番上のチップだけが光る。画面を離れると見張りをやめる", () => {
  const IO = class { constructor(cb) { globalThis.__io = this; this.cb = cb; this.obs = []; this.off = false; } observe(e) { this.obs.push(e.id); } disconnect() { this.off = true; } };
  const a = loadApp({ speech: true, globals: { IntersectionObserver: IO } });
  a.run("earList()");
  const io = a.ctx.__io || globalThis.__io;
  const n = a.get("SBANK.length");
  assert.equal(io.obs.length, n);
  const lit = () => [...Array(n).keys()].filter(i => a.el("sj-" + i).classList.contains("on"));
  assert.deepEqual(lit(), [0], "初めは最初の段階");
  io.cb([{ target: { id: "st-2" }, isIntersecting: true }, { target: { id: "st-3" }, isIntersecting: true }]);
  assert.deepEqual(lit(), [2]);
  assert.equal(a.el("sj-2")["aria-current"], "true");
  io.cb([{ target: { id: "st-2" }, isIntersecting: false }]);
  assert.deepEqual(lit(), [3]);
  a.run("home()");
  assert.equal(io.off, true);
});

test("トップへ戻る：耳の一覧と1語のページにある。ホームと演習には無い", () => {
  const a = loadApp({ speech: true });
  assert.doesNotMatch(a.html(), /id="totop"/);
  a.run("earList()"); assert.match(a.html(), /<button class="totop" id="totop" hidden aria-label="いちばん上へ">/);
  a.run('coreword("at")'); assert.match(a.html(), /id="totop"/);
  a.run('run("v")'); assert.doesNotMatch(a.html(), /id="totop"/);
});

test("トップへ戻るを押すと、いちばん上へ戻る", () => {
  const a = loadApp({ speech: true });
  a.run("globalThis.tops=[]; scrollTo=(o)=>tops.push(o); earList(); tops.length=0;");
  a.el("totop").onclick();
  assert.equal(a.get("tops.length"), 1);
  assert.equal(a.get("tops[0].top"), 0);
});

test("CSS：帯は sticky、トップへ戻るは 44px 以上でナビの上。動きを減らす設定で動きを止める", () => {
  const css = read("app.css");
  const rule = sel => { const m = css.match(new RegExp(sel.replace(/[.()>]/g, "\\$&") + "\\{([^}]*)\\}")); return m ? m[1] : ""; };
  assert.match(rule(".stagebar"), /position:sticky/);
  const w = rule(".totop").match(/width:(\d+)px/);
  assert.ok(w && +w[1] >= 44);
  assert.match(rule(".totop"), /bottom:calc\(\d+px \+ env\(safe-area-inset-bottom/);
  const rm = css.match(/@media \(prefers-reduced-motion: reduce\)\{(.*)\}/)[1];
  for (const s of [".bn", ".grp>summary::before", ".chipbtn"]) assert.ok(rm.includes(s), s);
});
