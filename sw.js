// قم بتغيير الرقم (v3, v4...) كلما قمت بتحديث كبير
const CACHE_NAME = 'maktouba-offline-v1797722351';

const urlsToCache = [
  '/Maktouba/',
  '/Maktouba/index.html',
  '/Maktouba/manifest.json',
  '/Maktouba/style.css',
  '/Maktouba/script.js',
  '/Maktouba/quran.js',
  '/Maktouba/rules.json',
   '/Maktouba/icon-192.png',
  '/Maktouba/icon-512.png',
  '/Maktouba/icon32.png',
  '/Maktouba/font/nouariabdelkabir.ttf',
  '/Maktouba/Data/symbols.json',
  '/Maktouba/Data/positions.json',
  '/Maktouba/Data/tafsir.js'
];

self.addEventListener('install', event => {
  self.skipWaiting(); // تفعيل النسخة الجديدة فوراً دون انتظار
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      for (const url of urlsToCache) {
        try {
          await cache.add(url);
        } catch (err) {
          console.warn('تخطي ملف:', url);
        }
      }
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName); // حذف التخزين القديم نهائياً
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = event.request.url;

  if (url.endsWith('.mp3') || url.includes('/listen/') || !url.startsWith(self.location.origin)) {
    return;
  }

  // استراتيجية "الشبكة أولاً" لملفات التصميم والكود (HTML, CSS, JS) لضمان ظهور التحديثات فوراً
  if (url.endsWith('.html') || url.endsWith('.css') || url.endsWith('script.js') || url.endsWith('/Maktouba/')) {
    event.respondWith(
      fetch(event.request)
        .then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request)) // الرجوع للمخزن فقط عند انقطاع الإنترنت
    );
    return;
  }

  // استراتيجية "المخزن أولاً" لملفات المصاحف الكبيرة والخطوط لسرعة الفتح
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      return cachedResponse || fetch(event.request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200 && event.request.method === 'GET') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        }
        return networkResponse;
      });
    })
  );
});