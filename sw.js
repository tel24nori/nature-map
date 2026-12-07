// 自然界隈マップ Service Worker
// アプリ本体（シェル）をキャッシュし、オフラインでも起動できるようにする。
// 地図タイルはネットワーク優先（容量が大きいためキャッシュしない）。
var CACHE = 'shizen-map-v49';
var SHELL = [
  './',
  './index.html',
  './spots.json',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './lib/leaflet.css',
  './lib/leaflet.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // CDNが落ちていても本体だけは入れる
      return Promise.all(SHELL.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k !== CACHE ? caches.delete(k) : Promise.resolve();
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var url = e.request.url;
  // 地図タイルはキャッシュせずネットワークへ（地理院タイルも含む：閲覧済みタイルの
  // キャッシュは地理院の確認が取れるまで実装しないため、明示的に対象外とする）
  if (url.indexOf('tile.openstreetmap.org') >= 0 || url.indexOf('arcgisonline.com') >= 0 || url.indexOf('cyberjapandata.gsi.go.jp') >= 0) return;
  if (e.request.method !== 'GET') return;
  // spots.json はネットワーク優先（スポット追加が古いキャッシュで隠れないように）
  if (url.indexOf('spots.json') >= 0) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); })
    );
    return;
  }
  // HTML本体はネットワーク優先（更新が確実に届くように）
  var isDoc = e.request.mode === 'navigate' || url.indexOf('index.html') >= 0;
  if (isDoc) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
        return res;
      }).catch(function () { return caches.match('./index.html'); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        // 同一オリジンのリソースは次回用にキャッシュ
        if (res.ok && url.indexOf(self.location.origin) === 0) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        throw new Error('offline');
      });
    })
  );
});
