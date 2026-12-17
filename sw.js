// LocalTunes 例会（検証版）— オフラインでも画面を開けるようにする
// ページ本体はネット優先（更新がすぐ届く）、つながらないときは保存しておいたものを使う。
// 曲（_audio/）と、Google など別のサイトへの通信には手を出さない。
const SHELL = 'lt-shell-v10';
const FILES = ['./', 'index.html', 'flags.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lt-shell-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/_audio/')) return;
  e.respondWith((async () => {
    try {
      // ブラウザのキャッシュ（GitHub Pages は10分）を通さず、毎回サーバーに確かめる。古い版が残らないように
      const r = await fetch(u.href, {cache: 'no-cache'});
      if (r.ok) { const c = await caches.open(SHELL); c.put(e.request, r.clone()); }
      return r;
    } catch {
      return (await caches.match(e.request, {ignoreSearch: true})) || (await caches.match('index.html')) || Response.error();
    }
  })());
});
