/* ==========================================================================
   ZION FILMS · shared behaviour for every concept page (GSAP 3.13 + ScrollTrigger + SplitText + Lenis)
   The page reads fully without this file: the CSS default is always the final state.

   Markup API (add these attributes; nothing else is needed):
   data-reveal            fades and rises in when scrolled into view          (data-delay=".15" optional, seconds)
   data-reveal="clip"     wipes in left to right (good for pictures)
   data-reveal="zoom"     put on an <img>: settles from a slight zoom
   data-split             a heading: each line rises in
   data-words             a statement: words light up as you scroll past
   data-parallax="8"      drifts by that many percent while crossing the screen
   data-trailer="ID"      on any button / picture: opens the YouTube trailer pop-up
   class="lang"           EN / Tamil toggle
   .nav                   gets .is-scrolled after 40px of scroll

   Script API (optional, in assets/js/cNN.js):
   Z.ready(function (gsap, ScrollTrigger, lenis) { ... })   runs after fonts and the shared setup are ready.
   Z.reduce is true when the visitor asked for reduced motion (then Z.ready callbacks are NOT called).
   Add data-no-lenis to <body> to switch smooth scrolling off (for example with CSS scroll-snap).
   ========================================================================== */
(function () {
  var d = document, root = d.documentElement, queue = [];
  var Z = window.Z = { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, ready: function (fn) { queue.push(fn); } };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* language toggle */
  $$('.lang').forEach(function (b) { b.addEventListener('click', function () { root.classList.toggle('is-ta'); if (window.ScrollTrigger) ScrollTrigger.refresh(); }); });

  /* trailer pop-up */
  var modal = d.createElement('div'); modal.className = 'modal'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Trailer');
  modal.innerHTML = '<button class="modal__close" type="button" aria-label="Close trailer"><i></i><i></i></button><div class="modal__frame"></div>';
  d.body.appendChild(modal);
  var frame = modal.querySelector('.modal__frame'), last = null, lenis = null;
  function openTrailer(id) { last = d.activeElement; frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; modal.hidden = false; lenis && lenis.stop(); modal.querySelector('.modal__close').focus(); }
  function closeTrailer() { modal.hidden = true; frame.innerHTML = ''; lenis && lenis.start(); last && last.focus(); }
  d.addEventListener('click', function (e) { var t = e.target.closest('[data-trailer]'); if (t) { e.preventDefault(); openTrailer(t.getAttribute('data-trailer')); } else if (e.target === modal || e.target.closest('.modal__close')) closeTrailer(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeTrailer(); });

  /* nav state */
  var nav = d.querySelector('.nav');
  if (nav) addEventListener('scroll', function () { nav.classList.toggle('is-scrolled', scrollY > 40); }, { passive: true });

  if (!window.gsap || !window.ScrollTrigger || Z.reduce) return;      // no motion: the page is already in its final state
  gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText);
  var EXPO = 'expo.out';

  if (window.Lenis && !d.body.hasAttribute('data-no-lenis')) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var id = a.getAttribute('href'); if (id.length < 2) return; var t = d.querySelector(id); if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 }); } }); });
  }
  Z.lenis = lenis;

  d.fonts.ready.then(function () {
    $$('[data-reveal]').forEach(function (el) {
      var kind = el.getAttribute('data-reveal'), delay = parseFloat(el.getAttribute('data-delay')) || 0, st = { trigger: el, start: 'top 88%', once: true };
      if (kind === 'clip') gsap.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', delay: delay, scrollTrigger: st });
      else if (kind === 'zoom') gsap.fromTo(el, { scale: 1.14 }, { scale: 1, duration: 2, ease: EXPO, delay: delay, scrollTrigger: { trigger: el.parentNode, start: 'top 88%', once: true } });
      else gsap.fromTo(el, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: EXPO, delay: delay, scrollTrigger: st });
    });
    if (window.SplitText) {
      $$('[data-split]').forEach(function (el) {
        SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 115, duration: 1.4, ease: EXPO, stagger: .1, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }); } });
      });
      $$('[data-words]').forEach(function (el) {
        SplitText.create(el, { type: 'words', autoSplit: true, onSplit: function (self) {
          return gsap.fromTo(self.words, { opacity: .16 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: true } }); } });
      });
    }
    $$('[data-parallax]').forEach(function (el) {
      var p = parseFloat(el.getAttribute('data-parallax')) || 8;
      gsap.fromTo(el, { yPercent: p }, { yPercent: -p, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    queue.forEach(function (fn) { try { fn(gsap, ScrollTrigger, lenis); } catch (e) { console.error(e); } });
    Z.ready = function (fn) { fn(gsap, ScrollTrigger, lenis); };
    ScrollTrigger.refresh();
  });
})();
