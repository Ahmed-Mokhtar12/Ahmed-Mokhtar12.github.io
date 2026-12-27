/* =========================================================
   Ahmed Mokhtar — Futuristic FX layer
   Particle network (only when scene.js cannot run), cursor
   spotlight, 3D portrait, expertise carousel, 3D tilt cards, glitch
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
  if (canvas && !reduce && root.getAttribute('data-scene') !== 'on') {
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
  var cards = document.querySelectorAll('.stat-card, .project-card, .timeline__content, .contact__card');
  cards.forEach(function (card) {
    card.classList.add('fx-card');
    if (!finePointer || reduce) return;
    var max = card.classList.contains('project-card') || card.classList.contains('contact__card') ? 7 : 11;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('is-tilting');
      card.style.setProperty('--d', '0s');
      card.style.setProperty('--ex', ((.5 - x) * 10).toFixed(1) + 'px');
      card.style.setProperty('--ey', ((.5 - y) * 10).toFixed(1) + 'px');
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

  /* ---------- 3D portrait: turns towards the pointer, sways on touch screens ---------- */
  var hero = document.getElementById('hero');
  if (hero && !reduce && 'IntersectionObserver' in window) {
    var aim = { x: 0, y: 0 }, now3d = { x: 0, y: 0 }, heroOn = false;
    if (finePointer) window.addEventListener('pointermove', function (e) {
      aim.x = e.clientX / window.innerWidth * 2 - 1; aim.y = e.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });
    var turn = function (t) {
      if (!heroOn) return;
      var sway = finePointer ? .18 : .6;
      now3d.x += (aim.x + Math.sin(t / 1900) * sway - now3d.x) * .07;
      now3d.y += (aim.y + Math.cos(t / 2500) * sway - now3d.y) * .07;
      hero.style.setProperty('--hx', now3d.x.toFixed(3));
      hero.style.setProperty('--hy', now3d.y.toFixed(3));
      requestAnimationFrame(turn);
    };
    new IntersectionObserver(function (en) {
      var on = en[en.length - 1].isIntersecting;
      if (on && !heroOn) { heroOn = true; requestAnimationFrame(turn); }
      heroOn = on;
    }).observe(hero);
  }

  /* ---------- Expertise carousel: the cards stand on a 3D ring ----------
     Without this script, or with reduced motion, they stay a plain grid. */
  var ring = document.querySelector('#expertise .cards-grid');
  if (ring && !reduce && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(ring.children), N = items.length, STEP = Math.PI * 2 / N;
    var angle = 0, goal = 0, open = 0, ringOn = false, hold = 0, drag = null, over = false, lastT = 0, radius = 0;
    items.forEach(function (el) { el.classList.remove('reveal'); el.classList.add('fx-card'); });
    ring.classList.add('ring');
    ring.tabIndex = 0;
    ring.setAttribute('role', 'group');
    ring.setAttribute('aria-label', 'Areas of expertise. Use the left and right arrow keys to turn.');

    var nav = document.createElement('div');
    nav.className = 'ring-nav';
    [['Previous', '\u2190', -1], ['Next', '\u2192', 1]].forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn--ghost'; btn.textContent = b[1];
      btn.setAttribute('aria-label', b[0] + ' area of expertise');
      btn.addEventListener('click', function () { step(b[2]); });
      nav.appendChild(btn);
    });
    ring.after(nav);

    var step = function (dir) { goal = (Math.round(goal / STEP) - dir) * STEP; hold = performance.now() + 9000; };
    var size = function () { radius = Math.min(430, ring.clientWidth * .5); };
    size(); window.addEventListener('resize', size);

    var place = function () {
      items.forEach(function (el, i) {
        var a = i * STEP + angle, s = Math.sin(a), c = Math.cos(a), depth = (c + 1) / 2;
        el.style.transform = 'translate(-50%,-50%) translate3d(' + (s * radius * open).toFixed(1) + 'px,' + ((1 - depth) * -46).toFixed(1) + 'px,' +
          ((c - 1) * 300).toFixed(1) + 'px) rotateY(' + (s * 48 * open).toFixed(1) + 'deg)';
        el.style.opacity = (Math.min(1, .14 + depth * 1.02) * Math.min(1, open * 1.6)).toFixed(3);
        el.style.zIndex = Math.round(depth * 100);
        el.classList.toggle('is-front', c > .92);
      });
    };
    var spinRing = function (t) {
      if (!ringOn) return;
      var dt = Math.min(60, t - lastT) / 1000; lastT = t;
      open += (1 - open) * (1 - Math.exp(-dt * 2.6));
      if (!drag && !over && t > hold && !ring.contains(document.activeElement)) {
        // rest on each card, then move on to the next
        goal = (Math.round(goal / STEP) - 1) * STEP; hold = t + 2800;
      }
      angle += (goal - angle) * (1 - Math.exp(-dt * (drag ? 18 : 5)));
      place();
      requestAnimationFrame(spinRing);
    };
    new IntersectionObserver(function (en) {
      var on = en[en.length - 1].isIntersecting;
      if (on && !ringOn) { ringOn = true; lastT = performance.now(); hold = Math.max(hold, lastT + 2800); requestAnimationFrame(spinRing); }
      ringOn = on;
    }, { threshold: .1 }).observe(ring);

    ring.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    });
    ring.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; });
    ring.addEventListener('pointerleave', function () { over = false; hold = performance.now() + 1500; });
    ring.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = { x: e.clientX, from: goal, moved: 0, hit: items.indexOf(e.target.closest('.feature-card')) };
      ring.setPointerCapture(e.pointerId);
    });
    ring.addEventListener('pointermove', function (e) {
      if (!drag) return;
      drag.moved = e.clientX - drag.x;
      goal = drag.from + drag.moved / radius;
    });
    ring.addEventListener('pointerup', function () {
      if (!drag) return;
      if (Math.abs(drag.moved) < 6 && drag.hit >= 0) {
        // a click brings that card to the front, the short way round
        var to = -drag.hit * STEP, full = Math.PI * 2;
        goal = to + Math.round((drag.from - to) / full) * full;
      } else goal = Math.round(goal / STEP) * STEP;
      drag = null; hold = performance.now() + 9000;
    });
    ring.addEventListener('pointercancel', function () { drag = null; goal = Math.round(goal / STEP) * STEP; });
    place();
  }

  /* ---------- Video phones: turn with the pointer, face the viewer while playing ----------
     Without this script the browser's own video controls are used. */
  document.querySelectorAll('.phone').forEach(function (phone) {
    var video = phone.querySelector('video'), play = phone.querySelector('.phone__play');
    video.controls = false;
    play.hidden = false;
    play.addEventListener('click', function () {
      video.controls = true;
      video.focus();
      var started = video.play();
      if (started) started.catch(function () { /* the browser's controls stay available */ });
    });
    video.addEventListener('play', function () { play.hidden = true; phone.classList.add('is-playing'); });
    video.addEventListener('ended', function () {
      video.controls = false; play.hidden = false; phone.classList.remove('is-playing');
      video.load(); // back to the poster
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (!en[en.length - 1].isIntersecting) video.pause(); }).observe(phone);
    }
    if (!finePointer || reduce) return;
    var item = phone.closest('.video-item');
    item.addEventListener('pointermove', function (e) {
      var r = item.getBoundingClientRect();
      phone.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 26).toFixed(2) + 'deg');
      phone.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 14).toFixed(2) + 'deg');
    });
    item.addEventListener('pointerleave', function () {
      phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg');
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
  document.querySelectorAll('.stats__grid, .cards-grid, .project-grid, .timeline').forEach(function (g) {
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
