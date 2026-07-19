/* =========================================================
   player.js — محرّك المشغّل الصوتي
   يتحكّم في عنصر <audio> ويصدر أحداثاً للواجهة (app.js)
   ========================================================= */

window.Player = (function () {
  const audio = document.getElementById("audio");

  const state = {
    reciter: null,      // القارئ الحالي { id, name, server, surahSet }
    surahId: null,      // رقم السورة الحالية 1..114
    isPlaying: false,
  };

  const listeners = {}; // name -> [fn]
  function on(name, fn) { (listeners[name] ||= []).push(fn); }
  function emit(name, payload) { (listeners[name] || []).forEach((fn) => fn(payload)); }

  /* ضبط القارئ الحالي (يعيد تحميل السورة الحالية إن وُجدت) */
  function setReciter(reciter, { keepSurah = true } = {}) {
    state.reciter = reciter;
    emit("reciterchange", reciter);
    if (keepSurah && state.surahId) {
      load(state.surahId, { autoplay: state.isPlaying });
    }
  }

  /* تحميل سورة معيّنة */
  function load(surahId, { autoplay = true } = {}) {
    if (!state.reciter) { emit("error", "يرجى اختيار قارئ أولاً"); return; }
    state.surahId = surahId;
    const url = QuranAPI.buildAudioUrl(state.reciter.server, surahId);
    audio.src = url;
    audio.load();
    emit("surahchange", { surahId, reciter: state.reciter });
    emit("loading", true);
    if (autoplay) play();
  }

  function play() {
    if (!audio.src) return;
    const p = audio.play();
    if (p && p.catch)
      p.catch((err) => {
        // سباق حميد: تغيير المصدر/الإيقاف قبل بدء التشغيل — نتجاهله (التلاوة الجديدة تعمل)
        if (err && (err.name === "AbortError" || /interrupt/i.test(err.message || ""))) return;
        // حظر التشغيل التلقائي (نادر لأن التشغيل يأتي بنقرة المستخدم)
        if (err && err.name === "NotAllowedError") { emit("error", "اضغط زر التشغيل ▶ لبدء التلاوة"); return; }
        emit("error", "تعذّر التشغيل: " + err.message);
      });
  }
  function pause() { audio.pause(); }
  function toggle() { audio.paused ? play() : pause(); }

  /* السورة التالية/السابقة ضمن السور المتاحة لهذا القارئ */
  function step(dir) {
    if (!state.surahId) return;
    let id = state.surahId;
    for (let i = 0; i < 114; i++) {
      id += dir;
      if (id < 1) id = 114;
      if (id > 114) id = 1;
      if (isSurahAvailable(id)) { load(id, { autoplay: true }); return; }
    }
  }
  const next = () => step(1);
  const prev = () => step(-1);

  function isSurahAvailable(surahId) {
    if (!state.reciter || !state.reciter.surahSet) return true;
    return state.reciter.surahSet.has(String(surahId));
  }

  function seekTo(percent) {
    if (audio.duration) audio.currentTime = (percent / 100) * audio.duration;
  }
  function skip(seconds) {
    if (audio.duration) {
      audio.currentTime = Math.min(Math.max(0, audio.currentTime + seconds), audio.duration);
    }
  }
  function setVolume(v) { audio.volume = Math.min(1, Math.max(0, v)); }
  function setMuted(m) { audio.muted = m; }

  /* ===== أحداث عنصر الصوت ===== */
  audio.addEventListener("playing", () => { state.isPlaying = true; emit("play"); emit("loading", false); });
  audio.addEventListener("pause",   () => { state.isPlaying = false; emit("pause"); });
  audio.addEventListener("waiting", () => emit("loading", true));
  audio.addEventListener("canplay", () => emit("loading", false));
  audio.addEventListener("loadedmetadata", () => emit("duration", audio.duration));
  audio.addEventListener("timeupdate", () =>
    emit("time", { current: audio.currentTime, duration: audio.duration })
  );
  audio.addEventListener("ended", () => { state.isPlaying = false; emit("ended"); });
  audio.addEventListener("error", () => {
    emit("loading", false);
    // تجاهُل الإلغاء الناتج عن تغيير المصدر بسرعة (ليس خطأ حقيقياً)
    if (audio.error && audio.error.code === 1 /* MEDIA_ERR_ABORTED */) return;
    if (audio.src) emit("error", "تعذّر تحميل التلاوة — تحقّق من الاتصال بالإنترنت.");
  });
  audio.addEventListener("volumechange", () =>
    emit("volumechange", { volume: audio.volume, muted: audio.muted })
  );

  return {
    on, state, audio,
    setReciter, load, play, pause, toggle, next, prev,
    isSurahAvailable, seekTo, skip, setVolume, setMuted,
  };
})();
