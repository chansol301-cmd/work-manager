// sw.js — PWA 설치 가능 조건 충족용 + 정적 셸 캐시
const V = 'wm-v1';
const SHELL = ['/', '/manifest.json', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // API·Supabase·CDN — 네트워크만 (캐시 금지, 실시간 데이터)
  if (u.pathname.startsWith('/api/') || u.hostname.includes('supabase') || u.hostname.includes('jsdelivr')) {
    return;
  }
  // 정적 셸 — 네트워크 우선, 실패 시 캐시
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(V).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
