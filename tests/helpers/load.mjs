// アプリのスクリプトを Node の中で読み込むための道具（偽の DOM・localStorage・時計・読み上げ）
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const read = f => readFileSync(join(ROOT, f), "utf8");

// index.html の <script src> を上から順に
export function appScripts() {
  return [...read("index.html").matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
}

function makeEl(doc, id) {
  const el = {
    id, innerHTML: "", textContent: "", value: "", onclick: null, onchange: null, style: {}, dataset: {},
    hidden: false, disabled: false, files: [], children: [],
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle(c) { this._s.has(c) ? this._s.delete(c) : this._s.add(c); } },
    focus() {}, remove() { el.removed = true; }, click() { if (el.onclick) el.onclick(); },
    setAttribute(k, v) { el[k] = v; }, appendChild(c) { el.children.push(c); return c; },
    addEventListener() {}, querySelector() { return makeEl(doc, null); }, querySelectorAll() { return []; },
    get firstElementChild() { return makeEl(doc, null); },
  };
  return el;
}

export function loadScripts(files, opts = {}) {
  const store = new Map(Object.entries(opts.storage || {}));
  const spoken = [];
  const els = new Map();
  const timers = [];
  let now = opts.now;
  const RealDate = Date;
  const document = {
    getElementById(id) {
      if (els.has(id)) {
        const e = els.get(id);
        if (id === "app" || !e.removed) return e;
      }
      const known = id === "app" || [...els.values()].some(e => e.id && typeof e.innerHTML === "string" && e.innerHTML.includes(`id="${id}"`));
      if (!known) return null;
      const e = makeEl(document, id); els.set(id, e); return e;
    },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    createElement(tag) { const e = makeEl(document, null); e.tag = tag; return e; },
    listeners: [],
    addEventListener(type, fn, o) { document.listeners.push({ type, fn, o }); },
    body: null,
  };
  // innerHTML が変わったら、中の古い要素は作り直す（同じ id でも新しい要素になる）
  const appEl = makeEl(document, "app");
  let appHtml = "";
  Object.defineProperty(appEl, "innerHTML", {
    get() { return appHtml; },
    set(v) { appHtml = v; for (const k of [...els.keys()]) if (k !== "app") els.delete(k); },
  });
  els.set("app", appEl);
  document.body = makeEl(document, null);

  const ctx = {
    console, document, setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout() {},
    setInterval: () => 0, clearInterval() {}, scrollTo() {}, addEventListener() {}, confirm: () => true, alert() {},
    navigator: { onLine: false }, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    __store: store, __timers: timers,
  };
  if (now !== undefined) {
    class FakeDate extends RealDate {
      constructor(...a) { if (a.length) super(...a); else super(now); }
      static now() { return now; }
    }
    ctx.Date = FakeDate;
  }
  if (opts.speech) {
    ctx.speechSynthesis = { speak: u => spoken.push(u.text), cancel() {}, getVoices: () => opts.voices || [] };
    ctx.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  }
  if (opts.globals) Object.assign(ctx, opts.globals);
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(read(f), ctx, { filename: f });
  return {
    // 文脈の外の配列・オブジェクトに写して返す（assert.deepEqual で比べられるように）。関数を含むものはそのまま
    get: expr => { const v = vm.runInContext(expr, ctx); if (v === null || typeof v !== "object") return v; try { return structuredClone(v); } catch { return v; } },
    run: code => vm.runInContext(code, ctx),
    setNow: ms => { now = ms; },
    html: () => appHtml,
    el: id => document.getElementById(id),
    spoken, store, timers, ctx,
  };
}

export const loadApp = (opts) => loadScripts(appScripts(), opts);
