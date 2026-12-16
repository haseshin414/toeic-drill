import test from "node:test"; import assert from "node:assert/strict";
import { loadScripts } from "./helpers/load.mjs";

const day = (g, ok, link = 0) => ({ g, link, ok, tip: "t", pairs: [["light", "right"], ["lead", "read"], ["load", "road"], ["lock", "rock"], ["glass", "grass"]], words: [["a", "あ"], ["b", "い"], ["c", "う"]] });
const SB = [{ st: "A", name: "子音", days: [day("L と R", 1), day("未確認", 0), day("B と V", 1)] }, { st: "B", name: "変化", days: [day("つながる音", 1, 1)] }];
const a = loadScripts(["js/backup.js", "js/ear.js"]);
const J = JSON.stringify;
const days = () => a.get(`earDays(${J(SB)})`);
const todayOf = (ear, hist = {}, key = "2026-12-17") => a.get(`earToday(${J(ear)},earDays(${J(SB)}),${J(hist)},${J(key)})`);
const E0 = { next: 0, round: 1, last: "", r2: 0 };

test("earDays：ファイル順に平らにし、段階を付ける", () => {
  const d = days();
  assert.deepEqual(d.map(x => x.g), ["L と R", "未確認", "B と V", "つながる音"]);
  assert.equal(d[3].st, "B"); assert.equal(d[3].link, 1);
});

test("初めての人は、1周目の最初の確認済みの日", () => {
  const r = todayOf(E0);
  assert.equal(r.mode, "new"); assert.equal(r.day.g, "L と R");
});

test("未確認（ok:0）の日は飛ばす", () => {
  assert.equal(todayOf({ ...E0, next: 1, last: "2026-12-16" }).day.g, "B と V");
});

test("今日もうやった → null、昨日やった → 次の日", () => {
  assert.equal(todayOf({ ...E0, last: "2026-12-17" }), null);
  const f = a.get(`earFinish(${J(E0)},"2026-12-16","new")`);
  assert.deepEqual(f, { next: 1, round: 1, last: "2026-12-16", r2: 0 });
  assert.equal(todayOf(f).day.g, "B と V");
});

test("1周目が終わったら、2周目は苦手な日だけ（3回以上・8割未満）を順に", () => {
  const ear = { next: 3, round: 1, last: "2026-12-16", r2: 0 };
  assert.equal(todayOf(ear, {}), null, "苦手が無ければ出ない");
  const hist = { "耳・L と R": [1, 1, 1, 1, 1], "耳・B と V": [0, 1, 0, 1], "耳・つながる音": [0, 0, 1], "耳・未確認": [0, 0, 0] };
  const r = todayOf(ear, hist);
  assert.equal(r.mode, "review"); assert.equal(r.day.g, "B と V");
  const f = a.get(`earFinish(${J(ear)},"2026-12-17","review")`);
  assert.deepEqual(f, { next: 3, round: 2, last: "2026-12-17", r2: 1 });
  assert.equal(todayOf(f, hist, "2026-12-18").day.g, "つながる音");
  assert.equal(todayOf({ ...f, r2: 2 }, hist, "2026-12-18").day.g, "B と V", "一巡したら最初から");
});

test("earVoice：1周目は偶数が女性、2周目は入れ替え", () => {
  assert.deepEqual([0, 1, 2].map(n => a.get(`earVoice(${n},1)`)), ["f", "m", "f"]);
  assert.deepEqual([0, 1, 2].map(n => a.get(`earVoice(${n},2)`)), ["m", "f", "m"]);
});

test("earQuestions：ID は s:組:0〜9、答えは pairs[n>>1][n&1]", () => {
  const qs = a.get(`earQuestions(earDays(${J(SB)})[0])`);
  assert.equal(qs.length, 10);
  assert.deepEqual(qs.map(q => q.id), Array.from({ length: 10 }, (_, n) => "s:L と R:" + n));
  assert.deepEqual(qs.map(q => q.target).slice(0, 4), ["light", "right", "lead", "read"]);
  assert.deepEqual(qs[3].choices, ["lead", "read"]);
});

test("earClipKey と EAR_RATE", () => {
  assert.equal(a.get(`earClipKey("light","f","n")`), "s:light:f:n");
  assert.deepEqual(a.get("EAR_RATE"), { s: 0.6, m: 0.8, n: 1.0 });
});

test("earFilesAhead：今日＋2日分のうち、ファイルがある音だけ", () => {
  const audio = { "s:light:f:n": "audio/s/light-f.mp3", "s:lead:m:n": "audio/s/lead-m.mp3", "s:light:m:s": "audio/s/x.mp3", "s:very:f:n": "audio/s/very.mp3" };
  // 確認済みの日の先頭2つ（どちらも link:0）：ゆっくり（s）の音は要らない
  const two = a.get(`earFilesAhead(earDays(${J(SB)}),${J(E0)},${J(audio)},2)`);
  assert.deepEqual(two.sort(), ["audio/s/lead-m.mp3", "audio/s/light-f.mp3"]);
  // 3日目（link:1 の日）まで入れると、ゆっくりの音も要る。データに無い語（very）は入らない
  const three = a.get(`earFilesAhead(earDays(${J(SB)}),${J(E0)},${J(audio)})`);
  assert.deepEqual(three.sort(), ["audio/s/lead-m.mp3", "audio/s/light-f.mp3", "audio/s/x.mp3"]);
  assert.deepEqual(a.get(`earFilesAhead(earDays(${J(SB)}),${J({ ...E0, next: 3 })},${J(audio)})`), []);
});

test("書き出しの検査に ear がある", () => {
  const ok = v => a.get(`BACKUP_CHECKS.ear(${J(v)})`);
  assert.equal(ok(E0), true);
  assert.equal(ok({ ...E0, round: 3 }), false);
  assert.equal(ok({ ...E0, next: -1 }), false);
  assert.equal(ok({ ...E0, last: 5 }), false);
  assert.equal(ok("x"), false);
});
