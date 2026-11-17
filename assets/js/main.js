/* AIDEN Lab — 테마 전환, 모바일 메뉴, 히어로 디퓨전 애니메이션 */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ── 테마 전환 ─────────────────────────────────────────────── */
  var themeBtn = document.getElementById('theme-toggle');
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set === 'light' || set === 'dark') return set;
    return darkQuery.matches ? 'dark' : 'light';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('aiden-theme', next);
      } catch (e) { /* 저장 불가 환경에서는 이번 방문에만 적용 */ }
    });
  }

  /* ── 모바일 메뉴 ───────────────────────────────────────────── */
  var navBtn = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  function setNav(open) {
    nav.classList.toggle('is-open', open);
    navBtn.setAttribute('aria-expanded', String(open));
    navBtn.setAttribute('aria-label', open ? navBtn.dataset.labelClose : navBtn.dataset.labelOpen);
  }

  if (navBtn && nav) {
    navBtn.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setNav(false);
        navBtn.focus();
      }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', function (e) {
      if (e.matches) setNav(false);
    });
  }

  /* ── 히어로: 노이즈 → "AIDEN" (디퓨전 역과정 모티프) ───────── */
  var canvas = document.getElementById('hero-canvas');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var tLabel = document.getElementById('hero-t');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var WORD = 'AIDEN';
  var FONT_STACK = '"Pretendard Variable", Pretendard, "Helvetica Neue", Arial, sans-serif';
  var META_H = 44;            // 하단 캡션 영역 높이(px)
  var MAX_POINTS = 1500;

  // 한 주기(초): 노이즈 유지 → 복원 → 유지 → 다시 노이즈
  var HOLD_NOISE = 1.2, DENOISE = 5.5, HOLD_CLEAN = 5.0, NOISE = 2.6;
  var CYCLE = HOLD_NOISE + DENOISE + HOLD_CLEAN + NOISE;

  var W = 0, H = 0, dpr = 1;
  var pts = [];
  var running = false, visible = true, rafId = 0, startTime = 0;

  function gauss() {
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function build() {
    var rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    // 글자를 보이지 않는 캔버스에 그린 뒤 격자 간격으로 표본을 뽑는다
    var off = document.createElement('canvas');
    off.width = Math.round(W);
    off.height = Math.round(H);
    var octx = off.getContext('2d');
    var areaH = H - META_H;
    var size = 200;
    octx.font = '800 ' + size + 'px ' + FONT_STACK;
    var measured = octx.measureText(WORD).width || 1;
    size = Math.min(size * (W * 0.8) / measured, areaH * 0.62);
    octx.font = '800 ' + size + 'px ' + FONT_STACK;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillStyle = '#fff';
    octx.fillText(WORD, W / 2, areaH / 2 + size * 0.04);

    var data = octx.getImageData(0, 0, off.width, off.height).data;
    var step = Math.max(3, Math.round(W / 120));
    var targets = [];
    for (;;) {
      targets = [];
      for (var y = 0; y < off.height; y += step) {
        for (var x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 128) targets.push([x, y]);
        }
      }
      if (targets.length <= MAX_POINTS) break;
      step += 1;
    }

    var cx = W / 2, cy = areaH / 2;
    var sx = W * 0.3, sy = areaH * 0.3;
    pts = targets.map(function (t) {
      return {
        tx: t[0], ty: t[1],
        // 서로 독립인 두 가우시안 잡음을 회전시키며 섞어, 분산은 유지한 채 계속 일렁이게 한다
        ax: gauss() * sx, ay: gauss() * sy,
        bx: gauss() * sx, by: gauss() * sy,
        speed: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        lag: Math.random() * 0.22,
        bright: Math.random() < 0.12
      };
    });
    // 끝까지 수렴하지 않는 배경 잡음 약간
    var ambient = Math.round(pts.length * 0.12);
    for (var i = 0; i < ambient; i++) {
      pts.push({
        tx: cx + gauss() * sx * 1.1, ty: cy + gauss() * sy * 1.1,
        ax: gauss() * sx * 0.25, ay: gauss() * sy * 0.25,
        bx: gauss() * sx * 0.25, by: gauss() * sy * 0.25,
        speed: 0.15 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        lag: 0, bright: false, ambient: true
      });
    }
    pts.cx = cx;
    pts.cy = cy;
    pts.step = step;
    return true;
  }

  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  // 시각 s(초)에서의 복원 진행도 p: 0 = 순수 잡음, 1 = 복원 완료
  function progressAt(s) {
    s = s % CYCLE;
    if (s < HOLD_NOISE) return 0;
    s -= HOLD_NOISE;
    if (s < DENOISE) return s / DENOISE;
    s -= DENOISE;
    if (s < HOLD_CLEAN) return 1;
    s -= HOLD_CLEAN;
    return 1 - s / NOISE;
  }

  function draw(seconds, p) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var cx = pts.cx, cy = pts.cy;
    var r = Math.max(1.05, pts.step * 0.3);

    for (var i = 0; i < pts.length; i++) {
      var q = pts[i];
      var th = q.phase + seconds * q.speed;
      var c = Math.cos(th), s = Math.sin(th);
      var ex = q.ax * c + q.bx * s;
      var ey = q.ay * c + q.by * s;
      var x, y, alpha;

      if (q.ambient) {
        x = q.tx + ex;
        y = q.ty + ey;
        alpha = 0.14 + 0.1 * (1 - p);
      } else {
        // x_t = √ᾱ·x₀ + √(1−ᾱ)·ε  — 정방향 확산 식과 같은 형태
        var a = smooth((p - q.lag) / (1 - q.lag));
        var sigma = Math.sqrt(1 - a * a);
        x = cx + (q.tx - cx) * a + ex * sigma;
        y = cy + (q.ty - cy) * a + ey * sigma;
        alpha = 0.3 + 0.62 * a;
      }

      if (y > H - META_H - 4) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = q.bright ? '#f2fbf6' : '#6fe0b4';
      ctx.beginPath();
      ctx.arc(x, y, q.ambient ? r * 0.7 : r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (tLabel) {
      var t = Math.round(1000 * (1 - p));
      tLabel.textContent = 't = ' + ('000' + t).slice(-4);
    }
  }

  function frame(now) {
    if (!running) return;
    if (!startTime) startTime = now;
    var s = (now - startTime) / 1000;
    draw(s, progressAt(s));
    rafId = requestAnimationFrame(frame);
  }

  function update() {
    var shouldRun = visible && !document.hidden && !reduceMotion && pts.length > 0;
    if (shouldRun && !running) {
      running = true;
      rafId = requestAnimationFrame(frame);
    } else if (!shouldRun && running) {
      running = false;
      cancelAnimationFrame(rafId);
    }
  }

  function init() {
    if (!build()) return;
    if (reduceMotion) {
      draw(0, 1);           // 움직임 줄이기 설정: 완성된 모습만 정지 화면으로
    } else {
      draw(0, 0);
      update();
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.05 }).observe(canvas);
  }
  document.addEventListener('visibilitychange', update);

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var rect = canvas.getBoundingClientRect();
      if (Math.abs(rect.width - W) < 2 && Math.abs(rect.height - H) < 2) return;
      init();
    }, 180);
  });

  // 웹폰트가 준비된 뒤 글자 모양을 뽑아야 서체가 일관된다 (최대 1.2초만 기다림)
  var started = false;
  function startOnce() {
    if (started) return;
    started = true;
    init();
  }
  if (document.fonts && document.fonts.load) {
    document.fonts.load('800 100px "Pretendard Variable"', WORD).then(startOnce, startOnce);
    setTimeout(startOnce, 1200);
  } else {
    startOnce();
  }
})();
