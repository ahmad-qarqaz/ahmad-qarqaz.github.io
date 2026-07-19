/* =========================================================
   app.js — ربط الواجهة بالمشغّل
   الوضع الليلي/النهاري · اختيار القارئ (نافذة) · السور حسب الأجزاء
   · الدعاء · المشاركة · Media Session (تحكّم شاشة القفل)
   ========================================================= */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const AR = window.toArabicDigits || ((n) => String(n));

  const el = {
    themeToggle: $("themeToggle"),
    shareBtn: $("shareBtn"),
    // مشغّل
    playerCard: document.querySelector(".player"),
    nowSurah: $("nowSurah"),
    nowReciter: $("nowReciter"),
    loadingBadge: $("loadingBadge"),
    seek: $("seek"),
    curTime: $("curTime"),
    durTime: $("durTime"),
    playBtn: $("playBtn"),
    prevBtn: $("prevBtn"),
    nextBtn: $("nextBtn"),
    rewindBtn: $("rewindBtn"),
    forwardBtn: $("forwardBtn"),
    muteBtn: $("muteBtn"),
    volume: $("volume"),
    autoNext: $("autoNext"),
    // اختيار القارئ
    reciterSelect: $("reciterSelect"),
    selAvatar: $("selAvatar"),
    selName: $("selName"),
    selRewaya: $("selRewaya"),
    reciterPicker: $("reciterPicker"),
    closePickerBtn: $("closePickerBtn"),
    reciterGrid: $("reciterGrid"),
    reciterSearch: $("reciterSearch"),
    // السور
    juzList: $("juzList"),
    surahList: $("surahList"),
    surahSearch: $("surahSearch"),
    // دعاء
    duaModal: $("duaModal"),
    openDuaBtn: $("openDuaBtn"),
    closeDuaBtn: $("closeDuaBtn"),
    hideDuaBtn: $("hideDuaBtn"),
  };

  let allReciters = [];   // كل القرّاء (للبحث)
  let topReciters = [];   // أفضل ١٠ (العرض الافتراضي)
  let seeking = false;
  let lastPosSec = -1;

  /* تظليل الجزء المقطوع من شريط (التقدّم/الصوت) — RTL: يمتلئ من اليمين */
  function paintFill(input, pct, color) {
    const p = Math.max(0, Math.min(100, pct));
    input.style.background =
      `linear-gradient(to left, ${color} ${p}%, var(--line) ${p}%)`;
  }

  /* ================= الوضع الليلي / النهاري ================= */
  function initTheme() {
    const saved = localStorage.getItem("khatma:theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(saved || (prefersDark ? "dark" : "light"));
    el.themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    });
  }
  function setTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    localStorage.setItem("khatma:theme", mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#0e1512" : "#0f5132");
  }

  /* ================= نافذة الدعاء ================= */
  function initDua() {
    const open = () => showModal(el.duaModal);
    const close = () => hideModal(el.duaModal);
    el.openDuaBtn.addEventListener("click", open);
    el.closeDuaBtn.addEventListener("click", close);
    el.hideDuaBtn.addEventListener("click", close);
    el.duaModal.addEventListener("click", (e) => { if (e.target === el.duaModal) close(); });

    const lastShown = localStorage.getItem("khatma:duaShown");
    const today = new Date().toDateString();
    if (lastShown !== today) {
      setTimeout(open, 900);
      localStorage.setItem("khatma:duaShown", today);
    }
  }

  /* أدوات فتح/إغلاق النوافذ */
  function showModal(m) { m.hidden = false; document.body.style.overflow = "hidden"; }
  function hideModal(m) {
    m.hidden = true;
    if (el.duaModal.hidden && el.reciterPicker.hidden) document.body.style.overflow = "";
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!el.reciterPicker.hidden) hideModal(el.reciterPicker);
    else if (!el.duaModal.hidden) hideModal(el.duaModal);
  });

  /* ================= المشاركة ================= */
  function initShare() {
    el.shareBtn.addEventListener("click", async () => {
      const shareData = {
        title: "ختمة القرآن الكريم",
        text: "شارك في ختمة القرآن صدقة جارية عن روح الحاج احمد ابرهيم قرقز (ابو انس) 🤲",
        url: location.href,
      };
      try {
        if (navigator.share) { await navigator.share(shareData); return; }
        await navigator.clipboard.writeText(shareData.url);
        toast("تم نسخ رابط الموقع ✓");
      } catch { /* أُلغيت المشاركة */ }
    });
  }

  /* ================= رسائل صغيرة ================= */
  let toastTimer;
  function toast(msg) {
    let t = $("miniToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "miniToast";
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2600);
  }

  /* ================= القرّاء ================= */
  function reciterInitials(name) {
    const parts = String(name).replace(/^ال/, "").trim().split(/\s+/);
    return (parts[0] || "؟").slice(0, 2);
  }

  /* بناء قائمة أفضل ١٠ قرّاء بمطابقة الأسماء */
  function buildTopReciters(list) {
    const frags = window.TOP_RECITER_FRAGMENTS || [];
    const chosen = [];
    const used = new Set();
    for (const f of frags) {
      const r = list.find((x) => !used.has(x.id) && x.name.includes(f));
      if (r) { chosen.push(r); used.add(r.id); }
    }
    // إن لم نصل إلى ١٠ (وضع عدم الاتصال) نكمل من المتاح
    for (const r of list) {
      if (chosen.length >= 10) break;
      if (!used.has(r.id)) { chosen.push(r); used.add(r.id); }
    }
    return chosen;
  }

  /* عرض قائمة القرّاء داخل النافذة */
  function renderReciterList(list) {
    el.reciterGrid.innerHTML = "";
    if (!list.length) {
      el.reciterGrid.innerHTML = '<p class="empty-hint">لا يوجد قارئ مطابق.</p>';
      return;
    }
    const frag = document.createDocumentFragment();
    for (const r of list) {
      const btn = document.createElement("button");
      btn.className = "reciter-card";
      btn.type = "button";
      btn.dataset.id = r.id;
      if (Player.state.reciter && Player.state.reciter.id === r.id) btn.classList.add("active");
      btn.innerHTML = `
        <span class="reciter-avatar">${reciterInitials(r.name)}</span>
        <span class="reciter-info">
          <span class="reciter-name">${r.name}</span>
          <span class="reciter-rewaya">${r.rewaya || ""}</span>
        </span>`;
      btn.addEventListener("click", () => { chooseReciter(r); hideModal(el.reciterPicker); });
      frag.appendChild(btn);
    }
    el.reciterGrid.appendChild(frag);
  }

  function openPicker() {
    const q = (el.reciterSearch.value || "").trim();
    renderReciterList(q ? searchReciters(q) : topReciters);
    showModal(el.reciterPicker);
    setTimeout(() => el.reciterSearch.focus(), 60);
  }

  function searchReciters(q) {
    const norm = (s) => s.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
    const nq = norm(q);
    return allReciters.filter((r) => norm(r.name).includes(nq));
  }

  function chooseReciter(r) {
    Player.setReciter(r, { keepSurah: true });
    // تحديث زر الاختيار
    el.selAvatar.textContent = reciterInitials(r.name);
    el.selName.textContent = r.name;
    el.selRewaya.textContent = r.rewaya || "";
    if (!Player.state.surahId) toast(`تم اختيار: ${r.name} — اختر سورة للبدء`);
  }

  /* ================= السور حسب الأجزاء ================= */
  function surahById(id) { return window.SURAHS.find((s) => s.id === id); }

  function makeSurahItem(s) {
    const btn = document.createElement("button");
    btn.className = "surah-item";
    btn.type = "button";
    btn.dataset.id = s.id;
    if (Player.state.surahId === s.id) btn.classList.add("playing");
    btn.innerHTML = `
      <span class="surah-num">${AR(s.id)}</span>
      <span class="surah-main">
        <span class="surah-name">${s.name}</span>
        <span class="surah-tag">${s.type === "m" ? "مكية" : "مدنية"}</span>
      </span>
      <span class="surah-playicon">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
      </span>`;
    btn.addEventListener("click", () => playSurah(s.id));
    return btn;
  }

  function renderJuz() {
    el.juzList.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const j of window.JUZ) {
      const surahs = window.SURAHS.filter((s) => s.id >= j.range[0] && s.id <= j.range[1]);
      const first = surahById(j.range[0]).name;
      const last = surahById(j.range[1]).name;
      const sub = j.label || (first === last ? `سورة ${first}` : `${first} — ${last}`);

      const folder = document.createElement("div");
      folder.className = "juz-folder";
      folder.dataset.juz = j.n;

      const header = document.createElement("button");
      header.className = "juz-header";
      header.type = "button";
      header.innerHTML = `
        <span class="juz-titles">
          <span class="juz-title">الجزء ${AR(j.n)}</span>
          <span class="juz-sub">${sub}</span>
        </span>
        <span class="juz-count">${AR(surahs.length)} سورة</span>
        <svg class="juz-chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
      header.addEventListener("click", () => toggleFolder(folder));

      const panel = document.createElement("div");
      panel.className = "juz-panel";
      for (const s of surahs) panel.appendChild(makeSurahItem(s));

      folder.appendChild(header);
      folder.appendChild(panel);
      frag.appendChild(folder);
    }
    el.juzList.appendChild(frag);
  }

  function toggleFolder(folder) {
    const isOpen = folder.classList.contains("open");
    // أكورديون: أغلق البقية
    el.juzList.querySelectorAll(".juz-folder.open").forEach((f) => { if (f !== folder) f.classList.remove("open"); });
    folder.classList.toggle("open", !isOpen);
  }

  function playSurah(surahId) {
    if (!Player.state.reciter) {
      if (topReciters[0]) chooseReciter(topReciters[0]);   // قارئ افتراضي لتسهيل التشغيل
      else { toast("جارٍ تحميل القرّاء…"); return; }
    }
    Player.load(surahId, { autoplay: true });
  }

  /* بحث السور: يعرض قائمة مسطّحة بدل الأجزاء */
  function filterSurahs(q) {
    q = (q || "").trim();
    if (!q) {
      el.surahList.hidden = true;
      el.juzList.hidden = false;
      return;
    }
    el.juzList.hidden = true;
    el.surahList.hidden = false;
    el.surahList.innerHTML = "";
    const norm = (s) => s.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
    const nq = norm(q);
    const results = window.SURAHS.filter((s) => norm(s.name).includes(nq) || String(s.id) === q || AR(s.id) === q);
    if (!results.length) {
      el.surahList.innerHTML = '<p class="empty-hint">لا توجد سورة مطابقة للبحث.</p>';
      return;
    }
    const frag = document.createDocumentFragment();
    for (const s of results) {
      const li = document.createElement("li");
      li.appendChild(makeSurahItem(s));
      frag.appendChild(li);
    }
    el.surahList.appendChild(frag);
  }

  function markPlayingSurah(surahId) {
    document.querySelectorAll(".surah-item").forEach((it) =>
      it.classList.toggle("playing", Number(it.dataset.id) === surahId)
    );
    // افتح الجزء الذي يحوي السورة الجارية (في وضع الأجزاء)
    const playing = el.juzList.querySelector(".surah-item.playing");
    if (playing) {
      const folder = playing.closest(".juz-folder");
      if (folder && !folder.classList.contains("open")) toggleFolder(folder);
    }
  }

  /* ================= أدوات وقت ================= */
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  function surahName(id) {
    const s = surahById(id);
    return s ? s.name : "";
  }

  /* ================= ربط أحداث المشغّل ================= */
  function wirePlayer() {
    el.reciterSelect.addEventListener("click", openPicker);
    el.closePickerBtn.addEventListener("click", () => hideModal(el.reciterPicker));
    el.reciterPicker.addEventListener("click", (e) => { if (e.target === el.reciterPicker) hideModal(el.reciterPicker); });
    el.reciterSearch.addEventListener("input", (e) => {
      const q = e.target.value.trim();
      renderReciterList(q ? searchReciters(q) : topReciters);
    });

    el.playBtn.addEventListener("click", () => {
      if (!Player.state.surahId) { toast("اختر سورة أولاً 🎧"); return; }
      Player.toggle();
    });
    el.prevBtn.addEventListener("click", () => Player.prev());
    el.nextBtn.addEventListener("click", () => Player.next());
    el.rewindBtn.addEventListener("click", () => Player.skip(-10));
    el.forwardBtn.addEventListener("click", () => Player.skip(10));

    el.seek.addEventListener("input", () => { seeking = true; paintFill(el.seek, parseFloat(el.seek.value), "var(--emerald-2)"); });
    el.seek.addEventListener("change", () => { Player.seekTo(parseFloat(el.seek.value)); seeking = false; });

    el.volume.addEventListener("input", () => { Player.setVolume(parseFloat(el.volume.value)); paintFill(el.volume, parseFloat(el.volume.value) * 100, "var(--gold-mid)"); });
    el.muteBtn.addEventListener("click", () => Player.setMuted(!Player.audio.muted));

    // تظليل ابتدائي للشريطين
    paintFill(el.seek, 0, "var(--emerald-2)");
    paintFill(el.volume, parseFloat(el.volume.value) * 100, "var(--gold-mid)");

    document.addEventListener("keydown", (e) => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (!el.reciterPicker.hidden || !el.duaModal.hidden) return;
      if (e.code === "Space") { e.preventDefault(); Player.toggle(); }
      else if (e.code === "ArrowLeft") Player.skip(-10);
      else if (e.code === "ArrowRight") Player.skip(10);
    });

    // ===== أحداث المشغّل =====
    Player.on("reciterchange", (r) => {
      el.nowReciter.textContent = r ? r.name : "— لم يتم اختيار قارئ —";
    });
    Player.on("surahchange", ({ surahId, reciter }) => {
      el.nowSurah.textContent = "سورة " + surahName(surahId);
      el.nowReciter.textContent = reciter.name;
      markPlayingSurah(surahId);
      updateMediaSession(surahId, reciter);
    });
    Player.on("play", () => {
      el.playerCard.classList.add("is-playing");
      el.playBtn.title = "إيقاف مؤقت";
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
    });
    Player.on("pause", () => {
      el.playerCard.classList.remove("is-playing");
      el.playBtn.title = "تشغيل";
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
    });
    Player.on("loading", (v) => { el.loadingBadge.hidden = !v; });
    Player.on("duration", (d) => { el.durTime.textContent = fmt(d); });
    Player.on("time", ({ current, duration }) => {
      el.curTime.textContent = fmt(current);
      if (!seeking && duration) {
        const pct = (current / duration) * 100;
        el.seek.value = pct;
        paintFill(el.seek, pct, "var(--emerald-2)");
        // تحديث موضع التلاوة على شاشة القفل/الإشعار (للتشغيل في الخلفية)
        const sec = Math.floor(current);
        if (sec !== lastPosSec && "mediaSession" in navigator && navigator.mediaSession.setPositionState) {
          lastPosSec = sec;
          try { navigator.mediaSession.setPositionState({ duration, position: current, playbackRate: 1 }); } catch {}
        }
      }
    });
    Player.on("ended", () => {
      el.playerCard.classList.remove("is-playing");
      if (el.autoNext.checked) Player.next();
    });
    Player.on("volumechange", ({ volume, muted }) => {
      const v = muted ? 0 : volume;
      el.volume.value = v;
      paintFill(el.volume, v * 100, "var(--gold-mid)");
      el.playerCard.classList.toggle("muted-audio", muted || volume === 0);
    });
    Player.on("error", (msg) => { toast(msg); el.loadingBadge.hidden = true; });
  }

  /* ================= Media Session ================= */
  function updateMediaSession(surahId, reciter) {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: "سورة " + surahName(surahId),
      artist: reciter.name,
      album: "ختمة القرآن — صدقة جارية عن الحاج احمد ابرهيم قرقز (ابو انس)",
      artwork: [
        { src: "assets/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "assets/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    });
    const set = (a, h) => { try { navigator.mediaSession.setActionHandler(a, h); } catch {} };
    set("play", () => Player.play());
    set("pause", () => Player.pause());
    set("previoustrack", () => Player.prev());
    set("nexttrack", () => Player.next());
    set("seekbackward", () => Player.skip(-10));
    set("seekforward", () => Player.skip(10));
  }

  /* ================= إقلاع ================= */
  async function boot() {
    initTheme();
    initDua();
    initShare();
    wirePlayer();

    renderJuz();
    el.surahSearch.addEventListener("input", (e) => filterSurahs(e.target.value));

    try {
      allReciters = await QuranAPI.getReciters();
    } catch {
      allReciters = (window.FALLBACK_RECITERS || []).map((r) => ({ ...r, surahSet: null }));
    }
    topReciters = buildTopReciters(allReciters);
    renderReciterList(topReciters);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
