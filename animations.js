/* ============================================================
   SHEAR Studio — Shared Animation Layer
   Runs on every page. Page-specific effects live in each HTML.
   ============================================================ */
(function () {
  'use strict';

  /* ── 1. FILM GRAIN OVERLAY ──────────────────────────────────
     Adds subtle animated noise texture to the page background
     without covering content. Gives the site depth and warmth. */
  function initGrain() {
    var svg = encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>" +
      "<filter id='g'>" +
      "<feTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/>" +
      "<feColorMatrix type='saturate' values='0'/>" +
      "</filter>" +
      "<rect width='200' height='200' filter='url(#g)'/>" +
      "</svg>"
    );
    var el = document.createElement('div');
    el.id = 'grain-overlay';
    el.setAttribute('aria-hidden', 'true');
    el.style.backgroundImage = "url(\"data:image/svg+xml," + svg + "\")";
    document.body.appendChild(el);
  }

  /* ── 2. GRADIENT HEADINGS (h2) ──────────────────────────────
     Applies an animated rose gradient sweep to all h2 elements.
     Skips any h2 with an explicit inline color already set. */
  function initGradientHeadings() {
    document.querySelectorAll('h2').forEach(function (h) {
      if (!h.style.color) h.classList.add('gradient-heading');
    });
  }

  /* ── 3. TUBELIGHT NAV INDICATOR ─────────────────────────────
     A glowing pill that slides under the hovered/active nav link.
     Also uses IntersectionObserver to track the current section. */
  function initNavIndicator() {
    var nav = document.querySelector('.nav-links');
    if (!nav) return;

    var ind = document.createElement('span');
    ind.className = 'nav-indicator';
    nav.appendChild(ind);

    function move(el) {
      var nR = nav.getBoundingClientRect();
      var eR = el.getBoundingClientRect();
      ind.style.left    = (eR.left - nR.left) + 'px';
      ind.style.width   = eR.width + 'px';
      ind.style.opacity = '1';
    }

    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { move(a); });
    });
    nav.addEventListener('mouseleave', function () {
      var cur = nav.querySelector('[aria-current="page"]');
      if (cur) move(cur); else ind.style.opacity = '0';
    });

    var cur = nav.querySelector('[aria-current="page"]');
    if (cur) requestAnimationFrame(function () { move(cur); });
  }

  /* ── 4. MAGNETIC BUTTONS ────────────────────────────────────
     Primary buttons follow the cursor with a dampened pull.
     Springs back smoothly when the cursor leaves. */
  function initMagneticButtons() {
    document.querySelectorAll('.nav-cta, .btn-primary').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width  / 2) * 0.18;
        var y = (e.clientY - r.top  - r.height / 2) * 0.22;
        btn.style.transition = 'transform 0.08s ease, background 0.22s ease';
        btn.style.transform  = 'translate(' + x + 'px, ' + y + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform 0.45s cubic-bezier(0.23,1,0.32,1), background 0.22s ease';
        btn.style.transform  = '';
        setTimeout(function () { btn.style.transition = ''; }, 460);
      });
    });
  }

  /* ── 5. 3D CARD TILT + MOUSE GLOW ──────────────────────────
     Service cards tilt in 3D towards the cursor.
     A radial glow follows the mouse within each card. */
  function initCardTilt() {
    document.querySelectorAll('.service-card').forEach(function (card) {
      card.style.willChange = 'transform';

      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width  - 0.5;
        var y = (e.clientY - r.top)  / r.height - 0.5;
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width  * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top)  / r.height * 100) + '%');
        card.style.transition = 'transform 0.1s ease';
        card.style.transform  =
          'perspective(700px) rotateX(' + (-y * 6) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-3px)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transition = 'transform 0.45s ease, border-color 0.26s ease, box-shadow 0.26s ease';
        card.style.transform  = '';
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    });
  }

  /* ── 6. PRICE COUNTER ───────────────────────────────────────
     Animates pound prices from 0 to their value on scroll.
     Triggers once per page load via IntersectionObserver. */
  function initPriceCounter() {
    var els = document.querySelectorAll('.price, .pricing-cell .amount');
    if (!els.length) return;

    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function animateCount(el) {
      var original = el.textContent;
      var raw      = original.replace(/[^0-9]/g, '');
      var target   = parseInt(raw, 10);
      if (!target) return;
      var prefix = (original.match(/^[^0-9]*/) || [''])[0];
      var suffix = original.indexOf('+') !== -1 ? '+' : '';
      var dur    = 1100;
      var t0     = performance.now();

      (function tick(now) {
        var p = Math.min((now - t0) / dur, 1);
        el.textContent = prefix + Math.round(ease(p) * target) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }(t0));
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });

    els.forEach(function (el) { obs.observe(el); });
  }

  /* ── INIT ───────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    initGrain();
    initGradientHeadings();
    initNavIndicator();
    initMagneticButtons();
    initCardTilt();
    initPriceCounter();
  });

}());
