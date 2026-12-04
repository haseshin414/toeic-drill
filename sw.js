// オフライン用：アプリのファイルを端末に保存しておき、圏外でも開けるようにする
// 中身を更新したら VERSION を上げる（古い保存分が入れ替わる）
const VERSION = "v6";
const FILES = ["./", "index.html", "app.css", "data.js", "p5/01-hinshi.js", "p5/02-doushi.js", "p5/03-zenchishi.js", "p5/04-setsuzoku.js", "p5/05-daimeishi.js", "p5/06-kankeishi.js", "p5/07-junndoushi.js", "p5/08-hikaku.js", "p5/09-gohou.js", "p5/10-goi.js", "core/01-prep.js", "core/02-verb-jhs.js", "app.js", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// ネットにつながるときは最新を取りに行き、つながらないときは保存分を使う
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
