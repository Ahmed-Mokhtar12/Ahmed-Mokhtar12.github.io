/* =========================================================
   Ahmed Mokhtar — depth on the portrait and the video phone
   Plain JS, no dependencies. The skyline is in scene.js.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 3D portrait: turns slightly towards the pointer ---------- */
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
      phone.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(2) + 'deg');
      phone.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 8).toFixed(2) + 'deg');
    });
    item.addEventListener('pointerleave', function () {
      phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg');
    });
  });
})();
