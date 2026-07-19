/* =========================================================
   api.js — طبقة الاتصال بواجهة mp3quran.net
   جلب القرّاء + بناء روابط الصوت + تخزين مؤقت في المتصفح
   ========================================================= */

window.QuranAPI = (function () {
  const BASE = "https://mp3quran.net/api/v3";
  const CACHE_KEY = "khatma:reciters:v1";
  const CACHE_TTL = 1000 * 60 * 60 * 24 * 7; // أسبوع

  /* بناء رابط ملف السورة الصوتي:
     الخادم + رقم السورة بثلاث خانات + .mp3
     مثال: https://server8.mp3quran.net/afs/001.mp3 */
  function buildAudioUrl(server, surahId) {
    const s = String(server || "").trim();
    const base = s.endsWith("/") ? s : s + "/";
    const num = String(surahId).padStart(3, "0");
    return base + num + ".mp3";
  }

  /* هل يقرأ هذا المصحف السورة المطلوبة؟ (بعض القرّاء لا يملكون كل السور) */
  function moshafHasSurah(moshaf, surahId) {
    if (!moshaf || !moshaf.surah_list) return true; // لا معلومات → نفترض نعم
    const set = String(moshaf.surah_list)
      .split(",")
      .map((x) => x.trim());
    return set.includes(String(surahId));
  }

  /* تطبيع رد الـ API إلى قائمة قرّاء مبسّطة:
     كل عنصر: { id, name, rewaya, server, surahSet:Set } */
  function normalize(apiReciters) {
    const out = [];
    for (const r of apiReciters || []) {
      const moshaf = Array.isArray(r.moshaf) ? r.moshaf : [];
      // نختار مصحف "حفص - مرتل" إن وُجد، وإلا أول مصحف كامل
      let m =
        moshaf.find((x) => /مرتل/.test(x.name || "") && (x.surah_total || 0) >= 114) ||
        moshaf.find((x) => (x.surah_total || 0) >= 114) ||
        moshaf[0];
      if (!m || !m.server) continue;
      out.push({
        id: `${r.id}-${m.id}`,
        name: r.name,
        rewaya: m.name || "",
        server: m.server,
        surahSet: m.surah_list
          ? new Set(String(m.surah_list).split(",").map((x) => x.trim()))
          : null,
      });
    }
    return out;
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || Date.now() - obj.t > CACHE_TTL) return null;
      // إعادة بناء Set من المصفوفة المخزّنة
      return obj.data.map((r) => ({
        ...r,
        surahSet: r.surahList ? new Set(r.surahList) : null,
      }));
    } catch {
      return null;
    }
  }

  function writeCache(list) {
    try {
      const data = list.map((r) => ({
        id: r.id,
        name: r.name,
        rewaya: r.rewaya,
        server: r.server,
        surahList: r.surahSet ? Array.from(r.surahSet) : null,
      }));
      localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data }));
    } catch {
      /* التخزين ممتلئ — نتجاهل بهدوء */
    }
  }

  /* الاحتياطي المطبّع (يعمل بدون إنترنت) */
  function fallbackList() {
    return (window.FALLBACK_RECITERS || []).map((r) => ({
      id: r.id,
      name: r.name,
      rewaya: r.rewaya,
      server: r.server,
      surahSet: null,
    }));
  }

  /* الدالة الرئيسية: تُعيد قائمة القرّاء.
     الأولوية: كاش حديث → الشبكة → كاش قديم → الاحتياطي المدمج */
  async function getReciters() {
    const cached = readCache();
    if (cached && cached.length) {
      // نرجّع الكاش فوراً، ونحدّث بالخلفية
      refreshInBackground();
      return cached;
    }
    try {
      const list = await fetchFromNetwork();
      if (list.length) return list;
    } catch (e) {
      console.warn("[QuranAPI] فشل جلب القرّاء من الشبكة:", e.message);
    }
    // أي كاش قديم متبقٍّ، وإلا الاحتياطي
    const stale = (function () {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const obj = JSON.parse(raw);
        return obj.data.map((r) => ({
          ...r,
          surahSet: r.surahList ? new Set(r.surahList) : null,
        }));
      } catch {
        return null;
      }
    })();
    return (stale && stale.length && stale) || fallbackList();
  }

  async function fetchFromNetwork() {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(`${BASE}/reciters?language=ar`, { signal: ctrl.signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      const list = normalize(json.reciters || json.data || []);
      if (list.length) writeCache(list);
      return list;
    } finally {
      clearTimeout(timer);
    }
  }

  let refreshing = false;
  function refreshInBackground() {
    if (refreshing) return;
    refreshing = true;
    fetchFromNetwork()
      .catch(() => {})
      .finally(() => (refreshing = false));
  }

  return { getReciters, buildAudioUrl, moshafHasSurah };
})();
