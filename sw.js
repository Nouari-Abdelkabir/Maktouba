const CACHE_NAME = 'maktouba-fast-v1';

// تخزين الملفات الأساسية الخفيفة فقط لضمان سرعة فتح التطبيق
const coreAssets = [
  '/Maktouba/',
  '/Maktouba/index.html',
  '/Maktouba/manifest.json',
  '/Maktouba/style.css',
  '/Maktouba/script.js',
  '/Maktouba/rules.json',
  '/Maktouba/icon-192.png',
  '/Maktouba/icon-512.png',
  '/Maktouba/font/nouariabdelkabir.ttf'
];

// 1. تثبيت فوري وخفيف جداً
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(coreAssets))
  );
});

// 2. حذف التخزين القديم الثقيل فوراً لتحرير ذاكرة الهاتف
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. تخزين ذكي عند الطلب (يخزن الرواية التي يفتحها المستخدم فقط)
self.addEventListener('fetch', event => {
  const url = event.request.url;

  // استثناء الصوتيات والروابط الخارجية
  if (url.endsWith('.mp3') || url.includes('/listen/') || !url.startsWith(self.location.origin)) {
    return;
  }

  // الملفات الأساسية: الشبكة أولاً لضمان أحدث تصميم
  if (url.endsWith('.html') || url.endsWith('.css') || url.endsWith('script.js') || url.endsWith('/Maktouba/')) {
    event.respondWith(
      fetch(event.request)
        .then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // ملفات المصاحف والتفسير: تُحفظ في الهاتف تلقائياً عند أول فتح لها فقط
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200 && event.request.method === 'GET') {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return networkResponse;
      });
    })
  );
});
