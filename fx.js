/* =========================================================
   Ahmed Mokhtar — Futuristic FX layer
   Particle network, cursor spotlight, 3D tilt cards, glitch
   and decode text, rotating roles, scroll progress, timeline
   fill, live clock. Plain JS, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;

  function accentRGB() {
    return root.getAttribute('data-theme') === 'light' ? '163,112,31' : '217,164,99';
  }

  /* ---------- Particle network background ---------- */
  var canvas = document.getElementById('fxCanvas');
  var mouse = { x: -9999, y: -9999 };
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, pts = [];

    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, (W * H) / 16000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 });
      }
    }
    resize();
    window.addEventListener('resize', resize);

    var running = true;
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(draw);
    });

    function draw() {
      if (!running) return;
      var c = accentRGB();
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        // gentle pull towards the cursor
        var mdx = mouse.x - p.x, mdy = mouse.y - p.y, md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 180) { p.x += mdx * .006; p.y += mdy * .006; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + c + ',.75)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 15000) {
            ctx.strokeStyle = 'rgba(' + c + ',' + (0.22 * (1 - d / 15000)).toFixed(3) + ')';
            ctx.lineWidth = .7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (md < 160) {
          ctx.strokeStyle = 'rgba(' + c + ',' + (0.45 * (1 - md / 160)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- Cursor spotlight ---------- */
  var spot = document.querySelector('.fx-spot');
  window.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (spot) { spot.style.setProperty('--mx', e.clientX + 'px'); spot.style.setProperty('--my', e.clientY + 'px'); }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });

  /* ---------- Scroll progress + timeline fill ---------- */
  var timeline = document.querySelector('.timeline');
  var tlItems = document.querySelectorAll('.timeline__item');
  var ticking = false;
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--progress', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var mid = window.innerHeight * .6;
      var t = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      timeline.style.setProperty('--tl', t.toFixed(4));
      tlItems.forEach(function (it) {
        it.classList.toggle('is-lit', it.getBoundingClientRect().top + 14 < mid);
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- 3D tilt + spotlight cards ---------- */
  var cards = document.querySelectorAll('.stat-card, .feature-card, .project-card, .about__pillar, .skill-group, .timeline__content, .contact__card');
  cards.forEach(function (card) {
    card.classList.add('fx-card');
    if (!finePointer || reduce) return;
    var max = card.classList.contains('project-card') || card.classList.contains('contact__card') ? 5 : 9;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('is-tilting');
      card.style.setProperty('--ry', ((x - .5) * max * 2).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y) * max * 2).toFixed(2) + 'deg');
      card.style.setProperty('--cx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--cy', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduce) {
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Stagger reveal inside grids ---------- */
  document.querySelectorAll('.stats__grid, .cards-grid, .project-grid, .toolbox__grid, .timeline, .about__side').forEach(function (g) {
    Array.prototype.forEach.call(g.querySelectorAll('.reveal'), function (el, i) {
      el.style.setProperty('--d', (i % 4) * 0.08 + 's');
    });
  });

  /* ---------- Decode (scramble) text ---------- */
  var GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEF';
  function decode(el, duration) {
    var final = el.getAttribute('data-final') || el.textContent;
    el.setAttribute('data-final', final);
    if (reduce) { el.textContent = final; return; }
    var start = performance.now();
    duration = duration || 900;
    (function frame(now) {
      var p = Math.min((now - start) / duration, 1);
      var out = '';
      for (var i = 0; i < final.length; i++) {
        var ch = final[i];
        if (ch === ' ' || i / final.length < p) out += ch;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }

  var titles = document.querySelectorAll('.section-head__title, .contact__title');
  if ('IntersectionObserver' in window) {
    var tObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { decode(en.target, 1000); obs.unobserve(en.target); }
      });
    }, { threshold: .5 });
    titles.forEach(function (t) { tObs.observe(t); });
  }

  /* ---------- Hero name: decode on load, then glitch now and then ---------- */
  var nameText = document.querySelector('.hero__name-text');
  if (nameText) {
    decode(nameText, 1300);
    if (!reduce) {
      setInterval(function () {
        nameText.classList.remove('is-glitching');
        void nameText.offsetWidth;
        nameText.classList.add('is-glitching');
      }, 4200);
    }
  }

  /* ---------- Rotating roles ---------- */
  var roleEl = document.querySelector('.hero__role');
  if (roleEl) {
    var roles = (roleEl.getAttribute('data-roles') || '').split('|').filter(Boolean);
    if (reduce || roles.length < 2) {
      roleEl.textContent = roles[0] || '';
    } else {
      var ri = 0, ci = 0, deleting = false;
      (function type() {
        var word = roles[ri];
        roleEl.textContent = word.slice(0, ci);
        if (!deleting && ci < word.length) { ci++; setTimeout(type, 55); }
        else if (!deleting) { deleting = true; setTimeout(type, 1900); }
        else if (ci > 0) { ci--; setTimeout(type, 28); }
        else { deleting = false; ri = (ri + 1) % roles.length; setTimeout(type, 250); }
      })();
    }
  }

  /* ---------- Live clock (Dubai time) in the nav status ---------- */
  var clock = document.querySelector('.nav__clock');
  if (clock) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Dubai' }); }
    catch (e) { fmt = null; }
    var tick = function () { clock.textContent = fmt ? fmt.format(new Date()) : new Date().toLocaleTimeString(); };
    tick(); setInterval(tick, 1000);
  }
})();
