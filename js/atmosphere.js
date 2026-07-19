/* =========================================================
   atmosphere.js — أجواء «المخطوطة المُذهّبة»
   (1) ذرّات ضوء ذهبية (Canvas) — سطح المكتب فقط، بأداء مُحسَّن
   (2) إمالة 3D خفيفة لصفحة العنوان تتبع المؤشّر
   تُعطَّل تماماً على الهواتف/اللمس/الأجهزة الضعيفة/تقليل الحركة.
   ========================================================= */

(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lowPower =
    (navigator.deviceMemory && navigator.deviceMemory < 4) ||
    Math.min(window.innerWidth, window.innerHeight) < 760;
  // نشغّل الزينة الثقيلة على سطح المكتب القويّ فقط
  const enableFx = fine && !reduce && !lowPower;

  /* ============ (1) ذرّات الضوء (سطح المكتب فقط) ============ */
  const canvas = document.getElementById("atmosphere");
  if (canvas && enableFx) {
    const ctx = canvas.getContext("2d", { alpha: true });
    let W = 0, H = 0, DPR = 1, particles = [], raf = null, running = true;
    let sprite = null, spriteDark = null, last = 0;
    const FRAME = 1000 / 30; // سقف 30 إطار/ث

    const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

    // صورة توهّج معدّة مسبقاً (تُرسم مرة واحدة بدل تدرّج لكل جُسيم/إطار)
    function makeSprite(rgb) {
      const S = 48;
      const c = document.createElement("canvas");
      c.width = c.height = S;
      const g = c.getContext("2d");
      const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      grd.addColorStop(0, `rgba(${rgb},1)`);
      grd.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grd;
      g.fillRect(0, 0, S, S);
      return c;
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth = window.innerWidth;
      H = canvas.clientHeight = window.innerHeight;
      canvas.width = W * DPR;
      canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      sprite = makeSprite("201,162,75");   // ذهب نهاري
      spriteDark = makeSprite("246,227,171"); // ذهب ليلي
      spawn();
    }

    function spawn() {
      const count = Math.round(Math.min(40, Math.max(16, (W * H) / 52000)));
      particles = Array.from({ length: count }, () => makeMote(true));
    }
    function makeMote(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 20,
        r: Math.random() * 2.2 + 0.9,
        vy: -(Math.random() * 0.24 + 0.07),
        sway: Math.random() * 0.45 + 0.12,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.45 + 0.16,
        tw: Math.random() * 0.018 + 0.004,
      };
    }

    function draw(ts) {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      if (ts - last < FRAME) return; // تقييد المعدّل
      last = ts;

      ctx.clearRect(0, 0, W, H);
      const img = isDark() ? spriteDark : sprite;
      for (const p of particles) {
        p.phase += p.tw;
        p.y += p.vy;
        p.x += Math.sin(p.phase) * p.sway * 0.4;
        if (p.y < -20) Object.assign(p, makeMote(false));
        const size = p.r * 6.4;
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase));
        ctx.drawImage(img, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    }

    function start() { if (!raf) { running = true; last = 0; raf = requestAnimationFrame(draw); } }
    function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = null; } }

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    resize();
    start();
  }

  /* ============ (2) إمالة 3D لصفحة العنوان (سطح المكتب فقط) ============ */
  const tilt = document.getElementById("tiltCard");
  if (tilt && enableFx) {
    const MAX = 5;
    let rect = null;
    tilt.style.transition = "transform .25s ease";
    function onMove(e) {
      rect = rect || tilt.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      tilt.style.transform = `perspective(1100px) rotateY(${px * MAX}deg) rotateX(${-py * MAX}deg)`;
    }
    function reset() { rect = null; tilt.style.transform = "perspective(1100px) rotateY(0) rotateX(0)"; }
    tilt.addEventListener("pointerenter", () => (rect = tilt.getBoundingClientRect()));
    tilt.addEventListener("pointermove", onMove, { passive: true });
    tilt.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", () => (rect = null), { passive: true });
  }
})();
