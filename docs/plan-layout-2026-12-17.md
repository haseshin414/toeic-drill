# レイアウトのブラッシュアップ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> 今回はユーザーの指定で **executing-plans（同じセッションで自分が実装）＋ test-driven-development ＋ verification-before-completion**。commit・push はしない（各タスクの「commit」は「全テストを通して progress.md に記録」に置きかえる）。

**Goal:** ホームを見出しで畳み、演習以外の画面にボトムナビ（現在地のハイライト付き）を置き、長い一覧にスクロールスパイとトップへ戻るを付ける。

**Architecture:** 画面はすべて app.js が `app.innerHTML` に描く。ボトムナビは `navHtml(cur)` を各画面の HTML の末尾に足し、`navBind()` で押したときの動きを付ける（index.html に固定で置くと、テストの偽 DOM が見つけられないため）。見た目は app.css だけ。

**Tech Stack:** 素の JavaScript・CSS、`node:test`。

**Spec:** `docs/design-layout-2026-12-17.md`

## Global Constraints

- style 属性・インラインスクリプト・on〜= 属性を使わない。外部 URL を入れない。CSP は変えない。
- 画面の文字は `esc()` を通す（固定の文言は除く）。
- 既存の id・文言・機能を消さない／変えない。既存テスト 188 件はそのまま通す。
- 色は既存トークン（`--surface` `--line` `--accent` `--accent-soft` `--muted` `--fg`）だけ。タップ領域 44px 以上。`env(safe-area-inset-bottom)` を使う。動きは `prefers-reduced-motion` で止める。
- app.js・app.css を変えたら sw.js の VERSION を `v21` → `v22`。

## Review Focus

1. 演習中（`show()`・耳の基礎の流れ・Part 3・4 の結果）にナビが出ない → Task 2 のテスト「演習中はナビが無い」。
2. 音のオン／オフでホームを描き直しても、開いた見出しは開いたまま → Task 1 のテスト「開いた見出しは描き直しても開いたまま」。
3. IntersectionObserver・matchMedia が無い環境（テスト・古い端末）で耳の一覧が落ちない → Task 3 のテスト（偽 DOM にはどちらも無い）。
4. ナビから図鑑・耳の一覧・マイ音声へ飛ぶと、鳴っている音が止まる（各画面の `stopAll()`）→ Task 2 のテスト「ナビの各ボタンで行き先へ」。
5. ナビで本文の最後や toast が隠れない → Task 2 の CSS テスト（`.wrap:has(.bnav)` の余白・toast の位置）。

---

### Task 1: ホームを見出しで畳む（サブメニューの開閉）

**Files:** Modify `app.js`（`home()`）・`app.css` / Test: `tests/app-layout.test.mjs`（新規）

**Interfaces:** Produces `HOME_GROUPS`（`[{id:"g-base",name:"基礎"},{id:"g-part",name:"Part 別"},{id:"g-look",name:"見る・聞く"},{id:"g-tool",name:"道具"}]` の並び）、`OPEN_GROUPS`（`Set` of group id、アプリを開いている間だけ）。

- [ ] Step 1: テストを書く
  - 「ホームの見出しは 基礎→Part 別→見る・聞く→道具 の順で、today より後」：`<details class="grp" id="g-base"` などの位置の順。
  - 「見出しは初期は閉じている」：`/<details[^>]* open/` が無い。
  - 「各見出しの中身」：g-base に m-v・m-c、g-part に m-5・m-2・m-2h・m-l・m-r、g-look に m-z・m-s・m-my、g-tool に m-b・snd-test・offline（次の `<details` までの区間に含まれる）。
  - 「開いた見出しは描き直しても開いたまま」：`a.el("g-part").open=true; a.el("g-part").ontoggle(); a.el("mute").onclick();` → `id="g-part" open`。
- [ ] Step 2: `node --test tests/app-layout.test.mjs` が失敗するのを確かめる。
- [ ] Step 3: `home()` のモード一覧を4つの `<details class="grp" id=…>`＋`<summary>`（名前・中身の名前・基礎と Part 別は「復習 N」）に分け、中に `<div class="modes">` を置く。ontoggle で `OPEN_GROUPS` を更新。CSS：`.grp summary` 48px 以上・三角の印・開いたときに回る（reduced-motion で動かさない）。
- [ ] Step 4: 新しいテストと全テストが通る。

### Task 2: ボトムナビと現在地のハイライト

**Files:** Modify `app.js`（`navHtml`・`navBind`、各画面）・`app.css` / Test: `tests/app-layout.test.mjs`

**Interfaces:** Produces `NAV`（`[["home","ホーム"],["zukan","コア図鑑"],["ear","耳の一覧"],["my","マイ音声"]]`）、`navHtml(cur: "home"|"zukan"|"ear"|"my") => string`、`navBind() => void`。ボタン id は `nav-home` `nav-zukan` `nav-ear` `nav-my`。

- [ ] Step 1: テストを書く
  - 「ホームにナビがあり、ホームが現在地」：`id="nav-home"` の button に `aria-current="page"`、他には無い。
  - 「ナビの各ボタンで行き先へ・現在地が変わる」：nav-zukan → html に「コアの図鑑」と nav-zukan が現在地。coregroup("前置詞")・coreword("at") も zukan。nav-ear → 耳の基礎の一覧・ear。nav-my（await）→ マイ音声・my。p5menu()・coremenu(false)・backupScreen() は home。
  - 「演習中はナビが無い」：run("v")・run("p5")・run("c")・耳の基礎の流れ（SDAYS[0].ok=1 で today）で `class="bnav"` が無い。
  - 「結果画面にはナビがある」：`summary({mode:"v",ids:["v:x"],ok:0,miss:[],i:1})`。
  - CSS：`.bnav` が `position:fixed` と `env(safe-area-inset-bottom` を含む、`.bn` の min-height が 44 以上、`.wrap:has(.bnav)` と toast のずらしがある。
- [ ] Step 2: 失敗を確かめる。
- [ ] Step 3: 実装。`<nav class="bnav" aria-label="主な移動">` に `<button class="bn" id="nav-…" aria-current?>` ＋ SVG アイコン（aria-hidden）＋文字。各画面（home・p5menu・coremenu・coregroup・coreword・earList・myAudioScreen・myPlayer・backupScreen・summary・mockSummary）の末尾に足し、`navBind()`。
- [ ] Step 4: 全テストが通る。

### Task 3: 長い一覧（スクロールスパイ・スムーズスクロール・トップへ戻る）

**Files:** Modify `app.js`（`earList`・`coreword`、scroll の見張り）・`app.css` / Test: `tests/app-layout.test.mjs`

**Interfaces:** Produces `totopHtml() => string`（`<button class="totop" id="totop" hidden aria-label="いちばん上へ">`）、`spyStages() => void`、`jumpTo(id) => void`。耳の一覧の段階 panel の id は `st-<番号>`（0 から）、チップは `sj-<番号>`。

- [ ] Step 1: テストを書く
  - 「耳の一覧に段階チップの帯がある」：`class="stagebar"`、`id="sj-0"`〜段階数ぶん、`id="st-0"`。チップを押しても落ちない（IntersectionObserver 無し）。
  - 「耳の一覧と1語のページにトップへ戻る」：`id="totop"`。ホームと演習には無い。
  - CSS：`.stagebar` が `position:sticky`、`.totop` が 44px 以上、`prefers-reduced-motion` の中に新しい動きの止め。
- [ ] Step 2: 失敗を確かめる。
- [ ] Step 3: 実装。scroll の見張りは読み込み時に1つだけ（`#totop` があれば `hidden` を `scrollY > innerHeight` で切り替え）。`jumpTo` は `scrollIntoView({behavior: reduce?"auto":"smooth"})`、`matchMedia` が無ければ "auto"。`spyStages` は IntersectionObserver があるときだけ、見えている段階のチップに `.on`＋`aria-current="true"`。
- [ ] Step 4: 全テストが通る。

### Task 4: 仕上げ

- [ ] sw.js の VERSION を `v22` に。README にレイアウトの記述があれば合わせる。
- [ ] `node --test "tests/**/*.test.mjs"` が全部通る（188＋新規）。`node --check app.js`。
- [ ] 実機確認ポイントを設計メモ7章と照らす。`.claude/settings.local.json` と `.superpowers/` を消す。`git diff --stat`。
