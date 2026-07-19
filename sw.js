/* =========================================================
   sw.js — Service Worker
   يخزّن "هيكل التطبيق" للعمل بدون إنترنت + تحديث ذكي
   ملاحظة: ملفات الصوت (mp3) تمرّ للشبكة مباشرة (لدعم التقديم/الترجيع
   وتفادي امتلاء التخزين).
   ========================================================= */

const VERSION = "khatma-v1.0.10";
const APP_CACHE = `app-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;

// هيكل التطبيق الأساسي (يُخزَّن عند التثبيت)
const APP_SHELL = [
  "./",
  "./index.html",
  "./offline.html",
  "./css/style.css?v=10",
  "./js/data.js?v=5",
  "./js/api.js?v=5",
  "./js/player.js?v=6",
  "./js/app.js?v=7",
  "./js/atmosphere.js?v=10",
  "./js/pwa.js?v=5",
  "./manifest.json",
  "./assets/icons/favicon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      // addAll يفشل كله لو فشل ملف واحد؛ نستخدم إضافة متسامحة
      Promise.all(
        APP_SHELL.map((url) =>
          cache.add(url).catch((e) => console.warn("[SW] تعذّر تخزين", url, e.message))
        )
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== APP_CACHE && k !== RUNTIME)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

// السماح للصفحة بطلب التفعيل الفوري للنسخة الجديدة
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // 1) ملفات الصوت (mp3quran) → الشبكة مباشرة (لا نعترضها؛ لدعم Range)
  if (/mp3quran\.net/.test(url.hostname) && /\.mp3(\?|$)/.test(url.pathname)) {
    return; // المتصفح يتولّاها
  }

  // 2) واجهة القرّاء (JSON) → الشبكة أولاً ثم الكاش
  if (/mp3quran\.net/.test(url.hostname) && url.pathname.includes("/api/")) {
    event.respondWith(networkFirst(req));
    return;
  }

  // 3) خطوط جوجل → stale-while-revalidate
  if (/fonts\.(googleapis|gstatic)\.com/.test(url.hostname)) {
    event.respondWith(staleWhileRevalidate(req));
    return;
  }

  // 3.5) صور الموقع (مثل صورة المرحوم) → الشبكة أولاً كي تظهر أي صورة محدّثة فوراً
  if (url.origin === self.location.origin && url.pathname.includes("/assets/img/")) {
    event.respondWith(networkFirst(req));
    return;
  }

  // 4) طلبات التنقّل (فتح الصفحة) → الشبكة ثم offline.html
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match("./index.html").then((r) => r || caches.match("./offline.html")))
    );
    return;
  }

  // 5) نفس الأصل (أصول التطبيق) → cache-first مع تحديث بالخلفية
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(req));
    return;
  }
});

async function cacheFirst(req) {
  const cached = await caches.match(req);
  if (cached) {
    fetch(req).then((res) => putRuntime(req, res)).catch(() => {});
    return cached;
  }
  try {
    const res = await fetch(req);
    putRuntime(req, res.clone());
    return res;
  } catch (e) {
    return cached || Response.error();
  }
}

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    putRuntime(req, res.clone());
    return res;
  } catch (e) {
    const cached = await caches.match(req);
    if (cached) return cached;
    throw e;
  }
}

async function staleWhileRevalidate(req) {
  const cached = await caches.match(req);
  const fetching = fetch(req)
    .then((res) => { putRuntime(req, res.clone()); return res; })
    .catch(() => cached);
  return cached || fetching;
}

async function putRuntime(req, res) {
  try {
    if (!res || res.status !== 200 || res.type === "opaqueredirect") return;
    const cache = await caches.open(RUNTIME);
    await cache.put(req, res);
  } catch {}
}
