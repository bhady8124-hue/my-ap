const CACHE_NAME = 'thqalayn-library-v2';

// 1. 📥 هنا نحط الأدعية والزيارات والملفات الأساسية (تنزل كبل أول ما يفتح الموقع)
const PRE_CACHE_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/icon-192.png',
    '/icon-512.png',
    '/mnhag1.jpg',
    
    // 📜 ملفات الأدعية والزيارات الشريفة (اكتب أسماء ملفاتك هنا بالظبط)
    '/books/kumail.pdf',
    '/books/sabah.pdf',
    '/books/ashura.pdf',
    '/books/kisa.pdf'
];

// التثبيت وحفظ الأدعية والزيارات فوراً بالخلفية
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('جاري تنزيل الأدعية والزيارات أوفلاين كبل...');
            return cache.addAll(PRE_CACHE_ASSETS);
        }).then(() => self.skipWaiting())
    );
});

// تفعيل وتنظيف الكاش القديم
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// ⚡ دالة المعالجة الذكية (الأدعية جاهزة كبل + الكتب تنحفظ أول ما تنفتح)
self.addEventListener('fetch', (event) => {
    if (event.request.url.includes('chrome-extension') || event.request.url.includes('127.0.0.1')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            // إذا الملف موجود بالكاش (مثل الأدعية الجاهزة أو كتاب مفتوح سابقاً) يفتحه فوراً
            if (cachedResponse) {
                return cachedResponse;
            }
            
            // إذا ملف مو مخزون (مثل الكتب الجديدة)، يروح يجيبه من النت ويخزنه للمستقبل
            return fetch(event.request).then((networkResponse) => {
                if (!networkResponse || networkResponse.status !== 200) {
                    return networkResponse;
                }
                
                // 📂 هنا السحر: إذا فتح كتاب جديد من فولدر books، يضمه بالكاش تلقائياً
                if (event.request.url.includes('/books/')) {
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });
                }
                
                return networkResponse;
            });
        }).catch(() => {
            console.log('الملف غير متوفر أوفلاين');
        })
    );
});