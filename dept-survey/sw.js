// เก็บหน้าไว้ในเครื่อง เปิดได้แม้ไม่มีเน็ต: ลองโหลดของใหม่ก่อน ช้าเกิน 3 วินาทีหรือโหลดไม่ได้ใช้ที่เก็บไว้
const CACHE = 'dept-survey-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dept-survey-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const key = req.mode === 'navigate' ? './' : req;
  const fresh = fetch(req).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(key, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise(done => setTimeout(done, 3000));
  e.respondWith(Promise.race([fresh, slow]).catch(() => null).then(async r => r || (await caches.match(key)) || fresh));
});
