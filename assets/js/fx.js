/* ============================================================
   Фоновые эффекты Зоны: угли, дым и радиационные частицы.
   Рисуется на canvas поверх обложки главной страницы.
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

  var W = 0;
  var H = 0;
  var dpr = 1;
  var embers = [];
  var smoke = [];
  var dust = [];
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
      x: rand(W * 0.55, W * 1.02),
      y: reset ? rand(H * 0.45, H) : H + rand(0, 40),
      r: rand(0.7, 2.2),
      vy: rand(-34, -14),
      vx: rand(-7, 7),
      life: rand(0.35, 1),
      flicker: rand(0.02, 0.07)
    };
  }

  function makeSmoke(reset) {
    return {
      x: rand(W * 0.58, W * 1.06),
      y: reset ? rand(H * 0.2, H * 0.9) : H * 0.95,
      r: rand(26, 70),
      vy: rand(-16, -5),
      vx: rand(-6, 2),
      a: rand(0.03, 0.09)
    };
  }

  function makeDust() {
    return {
      x: rand(0, W),
      y: rand(0, H),
      r: rand(0.4, 1.3),
      vx: rand(-5, 5),
      vy: rand(-4, 4),
      a: rand(0.05, 0.18)
    };
  }

  function build() {
    var area = W * H;
    var emberCount = Math.round(Math.min(120, Math.max(28, area / 14000)));
    var smokeCount = Math.round(Math.min(14, Math.max(4, area / 120000)));
    var dustCount = Math.round(Math.min(90, Math.max(20, area / 20000)));

    embers = [];
    smoke = [];
    dust = [];

    for (var i = 0; i < emberCount; i++) embers.push(makeEmber(true));
    for (var j = 0; j < smokeCount; j++) smoke.push(makeSmoke(true));
    for (var k = 0; k < dustCount; k++) dust.push(makeDust());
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

      var alpha = Math.max(0, Math.min(1, e.life)) * 0.9;
      var grd = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
      grd.addColorStop(0, "rgba(255, 186, 92, " + (alpha * 0.95).toFixed(3) + ")");
      grd.addColorStop(0.45, "rgba(232, 122, 44, " + (alpha * 0.45).toFixed(3) + ")");
      grd.addColorStop(1, "rgba(120, 44, 10, 0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSmoke(dt) {
    ctx.globalCompositeOperation = "source-over";
    for (var i = 0; i < smoke.length; i++) {
      var s = smoke[i];
      s.y += s.vy * dt;
      s.x += s.vx * dt;
      s.r += 8 * dt;

      if (s.y + s.r < -30) {
        smoke[i] = makeSmoke(false);
        continue;
      }

      var grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      grd.addColorStop(0, "rgba(146, 148, 138, " + s.a.toFixed(3) + ")");
      grd.addColorStop(1, "rgba(90, 92, 86, 0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDust(dt) {
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < dust.length; i++) {
      var d = dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (d.x < -10) d.x = W + 10;
      if (d.x > W + 10) d.x = -10;
      if (d.y < -10) d.y = H + 10;
      if (d.y > H + 10) d.y = -10;

      ctx.fillStyle = "rgba(168, 205, 132, " + d.a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  var last = 0;

  function frame(now) {
    if (!last) last = now;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, W, H);
    drawSmoke(dt);
    drawEmbers(dt);
    drawDust(dt);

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
