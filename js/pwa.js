/* =========================================================
   pwa.js — تسجيل الـ Service Worker + زر التثبيت + إشعار التحديث
   ========================================================= */

(function () {
  "use strict";

  /* ============ تسجيل الـ Service Worker ============ */
  // يعمل فقط عبر http/https (لا يعمل عند فتح الملف مباشرة file://)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    // هل كانت الصفحة يتحكّم بها SW قبل هذا التحميل؟
    // (يمنع إعادة التحميل الوهمية في أول زيارة عند تنفيذ clients.claim())
    const hadController = !!navigator.serviceWorker.controller;

    window.addEventListener("load", async () => {
      try {
        const reg = await navigator.serviceWorker.register("sw.js");

        // اكتشاف تحديث جديد يستبدل نسخة عاملة سابقة فقط
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && hadController) {
              showUpdateToast(reg);
            }
          });
        });
      } catch (e) {
        console.warn("[PWA] فشل تسجيل SW:", e.message);
      }
    });

    // إعادة التحميل بعد تفعيل نسخة جديدة — فقط إن كانت هناك نسخة سابقة
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing || !hadController) return;
      refreshing = true;
      location.reload();
    });
  }

  function showUpdateToast(reg) {
    const toast = document.getElementById("updateToast");
    const btn = document.getElementById("reloadBtn");
    if (!toast || !btn) return;
    toast.hidden = false;
    btn.addEventListener("click", () => {
      if (reg.waiting) reg.waiting.postMessage("SKIP_WAITING");
      toast.hidden = true;
    });
  }

  /* ============ زر التثبيت (Add to Home Screen) ============ */
  let deferredPrompt = null;
  const installBtn = document.getElementById("installBtn");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") installBtn.hidden = true;
      deferredPrompt = null;
    });
  }

  window.addEventListener("appinstalled", () => {
    if (installBtn) installBtn.hidden = true;
    deferredPrompt = null;
  });
})();
