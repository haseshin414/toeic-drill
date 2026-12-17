// オフライン用：アプリのファイルを端末に保存しておき、圏外でも開けるようにする
// 中身を更新したら VERSION を上げる（古い保存分が入れ替わる）
const VERSION = "v22";
const FILES = ["./", "index.html", "app.css", "data.js", "p5/01-hinshi.js", "p5/02-doushi.js", "p5/03-zenchishi.js", "p5/04-setsuzoku.js", "p5/05-daimeishi.js", "p5/06-kankeishi.js", "p5/07-junndoushi.js", "p5/08-hikaku.js", "p5/09-gohou.js", "p5/10-goi.js", "p5/rules.js", "p5/ja/01-hinshi.js", "p5/ja/02-doushi.js", "p5/ja/03-zenchishi.js", "p5/ja/04-setsuzoku.js", "p5/ja/05-daimeishi.js", "p5/ja/06-kankeishi.js", "p5/ja/07-junndoushi.js", "p5/ja/08-hikaku.js", "p5/ja/09-gohou.js", "p5/ja/10-goi.js","core/01-prep.js", "core/02-verb-jhs.js", "sound/01-consonant.js", "sound/02-link1.js", "sound/03-vowel.js", "sound/04-link2.js", "r7/01-sakiyomi.js", "r7/02-shougou.js", "r7/03-iikae.js", "lp34/01-conv.js", "lp34/02-talk.js","audio/manifest.js", "js/today.js", "js/backup.js", "js/ear.js", "js/p5.js", "js/l34.js","js/mock.js", "js/sound.js", "js/myaudio.js", "app.js", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
// 音声（audio/ の mp3・wav・m4a）は FILES に入れず、専用の保存場所に入れる。版を上げても消さない（取り直さない）
// 音声は中身が変わったら名前を変えて足すので、保存分をそのまま使ってよい。js/sound.js と同じ名前
const AUDIO_CACHE = "audio-1";
const isAudio = url => { const p = new URL(url).pathname; return p.includes("/audio/") && /\.(mp3|wav|m4a)$/.test(p); };
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== AUDIO_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// ネットにつながるときは最新を取りに行き、つながらないときは保存分を使う
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // 音声：保存分を先に使い、無ければ取りに行って音声の保存場所に入れる
  if (isAudio(e.request.url)) {
    e.respondWith(caches.open(AUDIO_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
