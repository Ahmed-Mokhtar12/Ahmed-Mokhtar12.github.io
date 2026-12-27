/* =========================================================
   Ahmed Mokhtar — depth and interaction
   Scroll progress, timeline fill, gentle card tilt, 3D portrait,
   expertise carousel, video phone, role line.
   Rule: at most one or two things move by themselves per screen.
   Plain JS, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;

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

  /* ---------- Gentle 3D tilt on cards ---------- */
  var cards = document.querySelectorAll('.stat-card, .project-card, .timeline__content, .contact__card');
  cards.forEach(function (card) {
    card.classList.add('fx-card');
    if (!finePointer || reduce) return;
    var max = card.classList.contains('project-card') || card.classList.contains('contact__card') ? 2.5 : 3.5;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('is-tilting');
      card.style.setProperty('--d', '0s');
      card.style.setProperty('--ex', ((.5 - x) * 4).toFixed(1) + 'px');
      card.style.setProperty('--ey', ((.5 - y) * 4).toFixed(1) + 'px');
      card.style.setProperty('--ry', ((x - .5) * max * 2).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y) * max * 2).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- 3D portrait: turns towards the pointer ---------- */
  var hero = document.getElementById('hero');
  if (hero && finePointer && !reduce && 'IntersectionObserver' in window) {
    var aim = { x: 0, y: 0 }, now3d = { x: 0, y: 0 }, heroOn = false;
    window.addEventListener('pointermove', function (e) {
      aim.x = e.clientX / window.innerWidth * 2 - 1; aim.y = e.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });
    var turn = function () {
      if (!heroOn) return;
      now3d.x += (aim.x - now3d.x) * .07;
      now3d.y += (aim.y - now3d.y) * .07;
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
     It turns only when the visitor asks (arrows, keys, drag, click).
     Without this script, or with reduced motion, they stay a plain grid. */
  var ring = document.querySelector('#expertise .cards-grid');
  if (ring && !reduce && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(ring.children), N = items.length, STEP = Math.PI * 2 / N;
    var angle = 0, goal = 0, open = 0, ringOn = false, drag = null, lastT = 0, radius = 0;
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

    var step = function (dir) { goal = (Math.round(goal / STEP) - dir) * STEP; };
    var size = function () { radius = Math.min(430, ring.clientWidth * .5); };
    size(); window.addEventListener('resize', size);

    var place = function () {
      items.forEach(function (el, i) {
        var a = i * STEP + angle, s = Math.sin(a), c = Math.cos(a), depth = (c + 1) / 2;
        el.style.transform = 'translate(-50%,-50%) translate3d(' + (s * radius * open).toFixed(1) + 'px,' + ((1 - depth) * -46).toFixed(1) + 'px,' +
          ((c - 1) * 300).toFixed(1) + 'px) rotateY(' + (s * 48 * open).toFixed(1) + 'deg)';
        el.style.opacity = (Math.min(1, depth * depth * 1.1) * Math.min(1, open * 1.6)).toFixed(3);
        el.style.zIndex = Math.round(depth * 100);
        el.classList.toggle('is-front', c > .92);
      });
    };
    var spinRing = function (t) {
      if (!ringOn) return;
      var dt = Math.min(60, t - lastT) / 1000; lastT = t;
      open += (1 - open) * (1 - Math.exp(-dt * 2.6));
      angle += (goal - angle) * (1 - Math.exp(-dt * (drag ? 18 : 5)));
      place();
      requestAnimationFrame(spinRing);
    };
    new IntersectionObserver(function (en) {
      var on = en[en.length - 1].isIntersecting;
      if (on && !ringOn) { ringOn = true; lastT = performance.now(); requestAnimationFrame(spinRing); }
      ringOn = on;
    }, { threshold: .1 }).observe(ring);

    ring.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    });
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
      drag = null;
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
      phone.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(2) + 'deg');
      phone.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 8).toFixed(2) + 'deg');
    });
    item.addEventListener('pointerleave', function () {
      phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg');
    });
  });

  /* ---------- Stagger reveal inside grids ---------- */
  document.querySelectorAll('.stats__grid, .cards-grid, .project-grid, .timeline').forEach(function (g) {
    Array.prototype.forEach.call(g.querySelectorAll('.reveal'), function (el, i) {
      el.style.setProperty('--d', (i % 4) * 0.05 + 's');
    });
  });

  /* ---------- Role line: fades through the list once, then rests on the first role ---------- */
  var roleEl = document.querySelector('.hero__role');
  var roles = roleEl ? (roleEl.getAttribute('data-roles') || '').split('|').filter(Boolean) : [];
  if (roles.length > 1 && !reduce) {
    var ri = 0;
    var next = function () {
      roleEl.classList.add('is-changing');
      setTimeout(function () {
        ri = (ri + 1) % roles.length;
        roleEl.textContent = roles[ri];
        roleEl.classList.remove('is-changing');
        if (ri) setTimeout(next, 4500);
      }, 400);
    };
    setTimeout(next, 5000);
  }
})();
