/* ==========================================================================
   ZION FILMS · CONCEPT 01 · PREMIERE
   Signature motion only: (1) the strip of stills pins and slides sideways as you
   scroll down on wide screens; (2) the hero still drifts slowly as it leaves.
   Phones, reduced motion and no-script keep the CSS default: a native sideways
   scroll with snap. Transforms only.
   ========================================================================== */
Z.ready(function (gsap, ScrollTrigger) {
  var d = document, mm = gsap.matchMedia();

  /* 1. The strip */
  var reel = d.querySelector('.c11 .reel');
  if (reel) {
    var stage = reel.querySelector('.reel__stage'), rail = reel.querySelector('.reel__rail'),
        view = reel.querySelector('.reel__view'), bar = reel.querySelector('.reel__bar i');
    mm.add('(min-width: 900px) and (min-height: 560px)', function () {
      view.scrollLeft = 0;
      reel.classList.add('is-pinned');
      var dist = function () { return Math.max(0, rail.offsetWidth - stage.clientWidth); };
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: reel, pin: stage, start: 'top top', end: function () { return '+=' + dist(); },
          scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
          refreshPriority: 1          /* measured before the reveals further down, so they wait for the pin */
        }
      });
      tl.to(rail, { x: function () { return -dist(); } }, 0);
      if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0);
      return function () { reel.classList.remove('is-pinned'); };
    });
  }

  /* 2. The hero still: a slow drift on the way out (only while it is full-bleed) */
  var hero = d.querySelector('.c11 .hero'), media = hero && hero.querySelector('.hero__media');
  if (media) {
    mm.add('(min-aspect-ratio: 401/300)', function () {
      gsap.to(media, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
  }
});

/* Option 4 · the cover: shows one title at a time and loops. Tabs jump to a title; it waits while a button is hovered or focused,
   while the trailer is open and while the tab is hidden. With reduced motion it does not move by itself. */
(function () {
  var root = document.querySelector('.c11 .cover'); if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('[data-slide]')), tabs = [].slice.call(root.querySelectorAll('[data-go]'));
  var HOLD = 3000, i = 0, timer = null, held = false, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.style.setProperty('--hold', HOLD + 'ms');
  function run() {
    clearTimeout(timer); root.classList.remove('is-run');
    if (reduce || held || document.hidden) return;
    void root.offsetWidth; root.classList.add('is-run');
    timer = setTimeout(function () { show(i + 1); }, HOLD);
  }
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { var on = k === i; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); if ('inert' in s) s.inert = !on; });
    tabs.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    run();
  }
  function hold(v) { held = v; run(); }
  tabs.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
  [].forEach.call(root.querySelectorAll('.cover__act'), function (el) {
    el.addEventListener('mouseenter', function () { hold(true); }); el.addEventListener('mouseleave', function () { hold(false); });
    el.addEventListener('focusin', function () { hold(true); }); el.addEventListener('focusout', function () { hold(false); });
  });
  if (document.body.classList.contains('v-d')) [].forEach.call(root.querySelectorAll('.cover__slides, .cover__tabs'), function (el) {   /* 4D: it also waits while the pointer is on the picture or the strip */
    el.addEventListener('mouseenter', function () { hold(true); }); el.addEventListener('mouseleave', function () { hold(false); });
  });
  document.addEventListener('visibilitychange', run);
  document.addEventListener('click', function (e) { if (e.target.closest('[data-trailer]')) hold(true); else if (held && !e.target.closest('.cover__act')) hold(false); });
  var x0 = null;
  root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 48) show(i + (dx < 0 ? 1 : -1)); }, { passive: true });
  show(0);
})();
