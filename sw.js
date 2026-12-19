const CACHE_NAME = 'maktouba-offline-v2';

const urlsToCache = [
  '/Maktouba/',
  '/Maktouba/index.html',
  '/Maktouba/manifest.json',
  '/Maktouba/style.css',
  '/Maktouba/script.js',
  '/Maktouba/quran.js',
  '/Maktouba/rules.json',
  '/Maktouba/colors.json',
  '/Maktouba/icon-192.png',
  '/Maktouba/icon-512.png',
  '/Maktouba/icon32.png',
  '/Maktouba/font/nouariabdelkabir.ttf',
  '/Maktouba/Data/symbols.json',
  '/Maktouba/Data/positions.json',
  '/Maktouba/Data/tafsir.js',
  
  '/Maktouba/Data/mushaf_qalun1.js',
  '/Maktouba/Data/mushaf_qalun2.js',
  '/Maktouba/Data/mushaf_qalun3.js',
  '/Maktouba/Data/mushaf_qalun4.js',
  '/Maktouba/Data/mushaf_warsh1.js',
  '/Maktouba/Data/mushaf_warsh2.js',
  '/Maktouba/Data/mushaf_warsh3.js',
  '/Maktouba/Data/mushaf_warsh4.js',
  '/Maktouba/Data/mushaf_asbahani.js',
  '/Maktouba/Data/mushaf_bazzi.js',
  '/Maktouba/Data/mushaf_qunbul.js',
  '/Maktouba/Data/mushaf_doori.js',
  '/Maktouba/Data/mushaf_doori1.js',
  '/Maktouba/Data/mushaf_soosi.js',
  '/Maktouba/Data/mushaf_hisham.js',
  '/Maktouba/Data/mushaf_ibnDhakwan.js',
  '/Maktouba/Data/mushaf_shubah.js',
  '/Maktouba/Data/mushaf_hafs.js',
  '/Maktouba/Data/mushaf_khalaf1.js',
  '/Maktouba/Data/mushaf_khalaf2.js',
  '/Maktouba/Data/mushaf_khallad1.js',
  '/Maktouba/Data/mushaf_khallad2.js',
  '/Maktouba/Data/mushaf_abuHarith.js',
  '/Maktouba/Data/mushaf_doori_kisai.js',
  '/Maktouba/Data/mushaf_ibnWardan.js',
  '/Maktouba/Data/mushaf_ibnJammaz.js',
  '/Maktouba/Data/mushaf_ruways.js',
  '/Maktouba/Data/mushaf_ruh.js',
  '/Maktouba/Data/mushaf_ishaq.js'
];

// تثبيت وتحميل المصاحف بالتتابع لضمان عدم فشل أي ملف
self.addEventListener('install', event => {
  self.skipWaiting();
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

// تفعيل التحديث الجديد وحذف النسخة القديمة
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

// العمل بدون إنترنت للمصاحف، وبالإنترنت للصوتيات فقط
self.addEventListener('fetch', event => {
  const url = event.request.url;

  if (url.endsWith('.mp3') || url.includes('/listen/') || !url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200 && event.request.method === 'GET') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        }
        return networkResponse;
      });
    })
  );
});
