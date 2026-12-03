/* ============================================================
   Фоновые эффекты Зоны: только угли и дым станции.
   Радиационная пыль убрана, чтобы обложка оставалась главной.
   Частицы живут в правой части кадра — там, где стоит ЧАЭС,
   и не перекрывают сталкера с артефактом.
   При prefers-reduced-motion анимация не запускается.
   ============================================================ */

(function () {
  "use strict";

  var canvas = document.getElementById("hero-fx");
  if (!canvas) return;

  var reduceMotion = window.matchMedia
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  /* Частицы занимают только правую полосу кадра */
  var ZONE_LEFT = 0.58;
  var ZONE_RIGHT = 1.02;

  var W = 0;
  var H = 0;
  var dpr = 1;
  var embers = [];
  var smoke = [];
  var rafId = null;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeEmber(reset) {
    return {
      x: rand(W * ZONE_LEFT, W * ZONE_RIGHT),
      y: reset ? rand(H * 0.30, H * 0.95) : rand(H * 0.82, H),
      r: rand(0.6, 1.7),
      vy: rand(-26, -12),
      vx: rand(-5, 5),
      life: rand(0.30, 0.85),
      flicker: rand(0.02, 0.06)
    };
  }

  function makeSmoke(reset) {
    return {
      x: rand(W * 0.62, W * 1.04),
      y: reset ? rand(H * 0.18, H * 0.85) : rand(H * 0.80, H * 0.95),
      r: rand(24, 62),
      vy: rand(-11, -4),
      vx: rand(-5, 1.5),
      a: rand(0.02, 0.055)
    };
  }

  function build() {
    var area = W * H;
    /* сознательно небольшое число частиц: эффект фоновый */
    var emberCount = Math.round(Math.min(70, Math.max(16, area / 26000)));
    var smokeCount = Math.round(Math.min(10, Math.max(3, area / 170000)));

    embers = [];
    smoke = [];

    for (var i = 0; i < emberCount; i++) embers.push(makeEmber(true));
    for (var j = 0; j < smokeCount; j++) smoke.push(makeSmoke(true));
  }

  function drawSmoke(dt) {
    ctx.globalCompositeOperation = "source-over";
    for (var i = 0; i < smoke.length; i++) {
      var s = smoke[i];
      s.y += s.vy * dt;
      s.x += s.vx * dt;
      s.r += 6 * dt;

      if (s.y + s.r < -30) {
        smoke[i] = makeSmoke(false);
        continue;
      }

      var grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      grd.addColorStop(0, "rgba(150, 152, 142, " + s.a.toFixed(3) + ")");
      grd.addColorStop(1, "rgba(96, 98, 90, 0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawEmbers(dt) {
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < embers.length; i++) {
      var e = embers[i];
      e.y += e.vy * dt;
      e.x += e.vx * dt;
      e.life -= e.flicker * dt;

      if (e.y < -20 || e.life <= 0) {
        embers[i] = makeEmber(false);
        continue;
      }

      var alpha = Math.max(0, Math.min(1, e.life)) * 0.55;
      var grd = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 3.4);
      grd.addColorStop(0, "rgba(255, 178, 88, " + (alpha * 0.85).toFixed(3) + ")");
      grd.addColorStop(0.45, "rgba(222, 116, 40, " + (alpha * 0.35).toFixed(3) + ")");
      grd.addColorStop(1, "rgba(110, 40, 8, 0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  var last = 0;

  function frame(now) {
    if (!last) last = now;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, W, H);

    /* рисуем только в правой полосе — сталкер слева остаётся чистым */
    ctx.save();
    ctx.beginPath();
    ctx.rect(W * (ZONE_LEFT - 0.04), 0, W * (1 - ZONE_LEFT + 0.06), H);
    ctx.clip();

    drawSmoke(dt);
    drawEmbers(dt);

    ctx.restore();

    rafId = requestAnimationFrame(frame);
  }

  function start() {
    resize();
    build();
    if (rafId) cancelAnimationFrame(rafId);
    last = 0;
    rafId = requestAnimationFrame(frame);
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 250);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    } else {
      start();
    }
  });

  start();
})();
