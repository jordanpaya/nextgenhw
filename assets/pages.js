// Shared behaviour for the subpages. Mirrors the relevant parts of nextgen-site.html.
(function () {
  // ===== SITE CONFIG: keep in sync with TICKET_URL in nextgen-site.html =====
  var TICKET_URL = '#tickets';   // tickets are live; the links keep their own href (home#tickets) as the fallback
  if (TICKET_URL) {
    document.querySelectorAll('[data-tickets]').forEach(function (a) { a.innerHTML = 'Buy tickets <span class="arr">&rarr;</span>'; });
  }

  // ---- tickets popup: every [data-tickets] button opens the three ways to pay (no separate tickets page) ----
  var TICKET_OPTS = [
    ['Pay with Credit Card', 'https://checkout.square.site/merchant/MLBTPGWGXWFQ3/checkout/EEKWIXOOVRX2FBENN62RDCIL', 'Default'],
    ['Pay with HW ID', 'https://docs.google.com/forms/d/e/1FAIpQLSeqC_R7eZuQzWXR0WNGf4TdF12-1137M-4U4_euRu71SjvRXg/viewform'],
    ['HW Faculty/Staff', 'https://docs.google.com/forms/d/e/1FAIpQLScDv1038Rn1WmRzufsBUGuBR-7I25ZBAewjD2oISlVutrTdng/viewform']
  ];
  window.ngTickets = function () {
    var d = document.getElementById('tix');
    if (!d) {
      d = document.createElement('dialog');
      if (!d.showModal) return false;
      d.id = 'tix'; d.className = 'tix'; d.tabIndex = -1; d.setAttribute('aria-labelledby', 'tix-h');
      d.innerHTML = '<div class="in"><div class="hd"><div><h2 id="tix-h">Buy tickets</h2><p class="sub">Choose how you would like to pay.</p></div>' +
        '<button class="x" type="button" aria-label="Close">&times;</button></div><div class="opts">' +
        TICKET_OPTS.map(function (o) { return '<a class="opt" href="' + o[1] + '" target="_blank" rel="noopener"><span>' + o[0] + (o[2] ? ' <small>' + o[2] + '</small>' : '') + '</span><i aria-hidden="true">&rarr;</i></a>'; }).join('') +
        '</div></div>';
      document.body.appendChild(d);
      var shut = function () {   // fade out, then close
        if (d.classList.contains('closing')) return;
        d.classList.add('closing');
        setTimeout(function () { d.classList.remove('closing'); d.close(); }, 190);
      };
      d.querySelector('.x').addEventListener('click', shut);
      d.querySelectorAll('.opt').forEach(function (o) {   // analytics (PostHog is only loaded on the public site)
        o.addEventListener('click', function () { if (window.posthog && window.posthog.capture) window.posthog.capture('ticket_option_clicked', { option: o.querySelector('span').firstChild.textContent.trim() }); });
      });
      d.addEventListener('click', function (e) { if (e.target === d) shut(); });   // click on the dimmed backdrop
      d.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });   // Esc
    }
    if (!d.open) { d.showModal(); d.querySelector('.opt').blur(); d.focus(); if (window.posthog && window.posthog.capture) window.posthog.capture('tickets_popup_opened'); }
    return true;
  };
  document.querySelectorAll('[data-tickets]').forEach(function (a) {
    a.addEventListener('click', function (e) { if (window.ngTickets()) e.preventDefault(); });
  });

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // countdown (days only, used in the footer band)
  var doors = new Date('2027-01-23T09:30:00-08:00');
  var el = document.getElementById('cta-days');
  if (el) el.textContent = Math.max(0, Math.floor((doors - new Date()) / 86400000));

  // scroll reveal
  var revs = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revs.forEach(function (r) { io.observe(r); });
  } else revs.forEach(function (r) { r.classList.add('in'); });

  // sticky nav: frosted bar once you leave the top
  var nav = document.getElementById('nav'), navTick = false;
  function navUpdate() {
    navTick = false;
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
  }
  window.addEventListener('scroll', function () { if (!navTick) { navTick = true; requestAnimationFrame(navUpdate); } }, { passive: true });
  navUpdate();

  // tilt + glare on cards marked data-tilt (fine pointers only)
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (vc) {
      vc.addEventListener('pointermove', function (e) {
        var r = vc.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        vc.classList.add('live');
        vc.style.setProperty('--ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
        vc.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
        vc.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        vc.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        vc.style.setProperty('--ix', ((0.5 - x) * 5).toFixed(1) + 'px');
        vc.style.setProperty('--iy', ((0.5 - y) * 4).toFixed(1) + 'px');
      });
      vc.addEventListener('pointerleave', function () {
        vc.classList.remove('live');
        ['--rx', '--ry'].forEach(function (k) { vc.style.setProperty(k, '0deg'); });
        ['--ix', '--iy'].forEach(function (k) { vc.style.setProperty(k, '0px'); });
      });
    });
  }

  // back to top
  var tt = document.getElementById('totop');
  if (tt) tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
})();

// ---- breakout speaker cards: the bio rises over the photo on hover (CSS) and on click or tap (here) ----
document.querySelectorAll('.spk').forEach(function (c) {
  var b = c.querySelector('.biobtn');
  c.addEventListener('click', function () {
    var open = c.classList.toggle('open');
    if (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.querySelector('span').textContent = open ? 'Hide bio' : 'Read bio'; }
  });
});
