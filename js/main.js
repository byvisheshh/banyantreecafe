/* ==========================================================================
   Banyan Tree Café: interactions
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.BTC_CONFIG || {};
  var MENU = window.BTC_MENU || { categories: [] };
  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';

  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* Seeded random, so the hand-drawn tree looks the same on every visit */
  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function el(tag, attrs) {
    var n = doc.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  var f1 = function (n) { return Math.round(n * 10) / 10; };

  /* ======================================================================
     1. Business details from config
     ====================================================================== */
  var links = CFG.links || {};
  var linkMap = {
    maps: links.maps, instagram: links.instagram, district: links.district,
    swiggy: links.swiggy, linktree: links.linktree, phone: CFG.phoneHref,
  };
  $$('[data-link]').forEach(function (a) {
    var url = linkMap[a.getAttribute('data-link')];
    if (url) a.setAttribute('href', url);
  });
  $$('[data-text="instagramHandle"]').forEach(function (n) { if (links.instagramHandle) n.textContent = links.instagramHandle; });
  $$('[data-year]').forEach(function (n) { n.textContent = String(new Date().getFullYear()); });
  if (CFG.address) {
    $$('[data-address]').forEach(function (n) {
      n.innerHTML = [CFG.address.line1, CFG.address.line2, CFG.address.line3].filter(Boolean).join('<br>');
    });
  }
  var mapFrame = $('[data-map]');
  if (mapFrame && links.mapsEmbed) mapFrame.src = links.mapsEmbed;

  /* Mark images that finished before this script ran */
  $$('img').forEach(function (img) { if (img.complete && img.naturalWidth) img.classList.add('is-loaded'); });

  /* ======================================================================
     2. Opening hours & live status (always in India Standard Time)
     ====================================================================== */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var hours = CFG.hours || {};
  var toMin = function (hm) { var p = hm.split(':'); return (+p[0]) * 60 + (+p[1]); };
  function fmt(hm, short) {
    var m = toMin(hm), h = Math.floor(m / 60) % 24, mm = m % 60;
    var ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
    if (short && mm === 0) return h12 + ' ' + ap;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
  }
  function nowInTZ() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: CFG.timezone || 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { day: day, min: ((+o.hour) % 24) * 60 + (+o.minute) };
    } catch (e) {
      var d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function rangeText(day) {
    var r = hours[day] || [];
    if (!r.length) return 'Closed';
    return r.map(function (x) { return fmt(x[0]) + ' – ' + fmt(x[1]); }).join(', ');
  }
  function computeStatus() {
    var n = nowInTZ(), today = hours[n.day] || [];
    for (var i = 0; i < today.length; i++) {
      var o = toMin(today[i][0]), c = toMin(today[i][1]);
      if (n.min >= o && n.min < c) {
        return { open: true, soon: c - n.min <= 45, text: (c - n.min <= 45 ? 'Closing soon' : 'Open now') + ' · until ' + fmt(today[i][1], true) };
      }
      if (n.min < o) return { open: false, text: 'Closed now · opens ' + fmt(today[i][0], true) + ' today' };
    }
    for (var k = 1; k <= 7; k++) {
      var d = (n.day + k) % 7, r = hours[d] || [];
      if (r.length) return { open: false, text: 'Closed now · opens ' + fmt(r[0][0], true) + (k === 1 ? ' tomorrow' : ' ' + DAYS[d]) };
    }
    return { open: false, text: 'Closed' };
  }
  function paintStatus() {
    var s = computeStatus();
    var pill = $('#status .open-pill__text');
    if (pill) {
      var bits = s.text.split(' · ');
      pill.innerHTML = '<b>' + bits[0] + '</b>' + (bits[1] ? ' · ' + bits[1] : '');
    }
    $$('[data-status-dot]').forEach(function (d) {
      d.classList.toggle('is-open', s.open);
      d.classList.toggle('is-closed', !s.open);
      d.setAttribute('title', s.text);
    });
  }
  function paintHours() {
    var tb = $('#hours-table tbody');
    var today = nowInTZ().day;
    if (tb) {
      var order = [1, 2, 3, 4, 5, 6, 0], html = '';
      order.forEach(function (d) {
        html += '<tr' + (d === today ? ' class="is-today"' : '') + '><td>' + DAYS[d] + (d === today ? ' <span class="sr">(today)</span>' : '') + '</td><td>' + rangeText(d) + '</td></tr>';
      });
      tb.innerHTML = html;
    }
    var fh = $('#footer-hours');
    if (fh) {
      var all = [0, 1, 2, 3, 4, 5, 6].map(rangeText);
      var same = all.every(function (x) { return x === all[0]; });
      fh.textContent = same ? 'Daily, ' + all[0] : 'Mon–Sun, see the hours above';
    }
  }
  paintStatus(); paintHours();
  setInterval(paintStatus, 60000);

  /* ======================================================================
     3. Hand-drawn banyan (procedural SVG)
     ====================================================================== */
  function scallop(points, bumpK, rand) {
    var d = '';
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i], b = points[i + 1];
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      var nx = dy / len, ny = -dx / len;
      var bump = len * bumpK * (0.75 + rand() * 0.5);
      var cx = (a[0] + b[0]) / 2 + nx * bump, cy = (a[1] + b[1]) / 2 + ny * bump;
      d += ' Q' + f1(cx) + ' ' + f1(cy) + ' ' + f1(b[0]) + ' ' + f1(b[1]);
    }
    return d;
  }

  /* Returns path data for a banyan: canopy, trunk strands, aerial roots, ground, leaf ticks */
  function makeBanyan(o) {
    var r = rng(o.seed || 1), W = o.w, H = o.h;
    var x0 = o.x0, x1 = o.x1, top = o.top, base = o.base, ground = o.ground, cx = (x0 + x1) / 2;
    var n = o.bumps || 16, upper = [], lower = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var y = base - (base - top) * Math.pow(Math.sin(Math.PI * t), 0.55);
      upper.push([x0 + t * (x1 - x0) + (r() - 0.5) * 6, y + (i === 0 || i === n ? 0 : (r() - 0.5) * 10)]);
    }
    var m = Math.round(n * 0.8);
    for (var j = 0; j <= m; j++) {
      var tt = j / m;
      lower.push([x1 - tt * (x1 - x0), base + Math.sin(tt * Math.PI) * (o.belly || 10) + (j === 0 || j === m ? 0 : (r() - 0.5) * 6)]);
    }
    var canopy = 'M' + f1(upper[0][0]) + ' ' + f1(upper[0][1]) + scallop(upper, 0.55, r) +
      scallop([upper[n]].concat(lower.slice(1)), 0.3, r) + ' Z';

    var trunk = [], strands = o.strands || 6, tw = o.trunkW || 34;
    for (var s = 0; s < strands; s++) {
      var k = strands === 1 ? 0 : s / (strands - 1) - 0.5;
      var sx = cx + k * tw + (r() - 0.5) * 4, ex = cx + k * tw * 2.6 + (r() - 0.5) * 10;
      var sy = base + (o.belly || 10) * 0.6, h = ground - sy;
      trunk.push('M' + f1(sx) + ' ' + f1(sy) + ' C' + f1(sx + (r() - 0.5) * 14) + ' ' + f1(sy + h * 0.35) + ' ' +
        f1(ex + (r() - 0.5) * 14) + ' ' + f1(sy + h * 0.7) + ' ' + f1(ex) + ' ' + f1(ground));
    }

    var roots = [], count = o.roots || 30;
    for (var q = 0; q < count; q++) {
      var x = x0 + 24 + r() * (x1 - x0 - 48);
      if (Math.abs(x - cx) < tw * 1.3) x += (x < cx ? -1 : 1) * tw * 1.4;
      var tx = (x - x0) / (x1 - x0);
      var y0 = base + Math.sin(tx * Math.PI) * (o.belly || 10) - 2;
      var prop = r() < (o.propChance || 0.18);
      var len = prop ? ground - y0 : (ground - y0) * (0.18 + r() * 0.62);
      var w1 = (r() - 0.5) * 7, w2 = (r() - 0.5) * 7;
      roots.push({
        d: 'M' + f1(x) + ' ' + f1(y0) + ' C' + f1(x + w1) + ' ' + f1(y0 + len * 0.35) + ' ' + f1(x + w2) + ' ' + f1(y0 + len * 0.7) + ' ' + f1(x + (r() - 0.5) * 5) + ' ' + f1(y0 + len),
        w: prop ? 2.2 + r() * 1.4 : 0.9 + r() * 0.9,
      });
    }

    var g = 'M0 ' + f1(ground);
    for (var gx = 0; gx <= W; gx += W / 18) g += ' Q' + f1(gx + W / 36) + ' ' + f1(ground + (r() - 0.5) * 5) + ' ' + f1(Math.min(W, gx + W / 18)) + ' ' + f1(ground);

    var leaves = [];
    for (var L = 0; L < (o.leaves || 0); L++) {
      var lx = x0 + 30 + r() * (x1 - x0 - 60), ltx = (lx - x0) / (x1 - x0);
      var ly0 = base - (base - top) * Math.pow(Math.sin(Math.PI * ltx), 0.55) + 14;
      var ly = ly0 + r() * (base - ly0 - 8);
      var a = r() * Math.PI * 2, ll = 5 + r() * 6;
      leaves.push('M' + f1(lx) + ' ' + f1(ly) + ' q' + f1(Math.cos(a) * ll * 0.5 - Math.sin(a) * 3) + ' ' + f1(Math.sin(a) * ll * 0.5 + Math.cos(a) * 3) + ' ' + f1(Math.cos(a) * ll) + ' ' + f1(Math.sin(a) * ll));
    }
    return { canopy: canopy, trunk: trunk, roots: roots, ground: g, leaves: leaves };
  }
  function setLen(p) { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength() + 2) + 'px'); } catch (e) { /* ignore */ } }

  /* Intro art: outline drawing */
  function buildIntroArt(host) {
    var W = 560, H = 300;
    var b = makeBanyan({ seed: 21, w: W, h: H, x0: 38, x1: 522, top: 18, base: 138, ground: 292, roots: 26, strands: 5, trunkW: 22, belly: 12, propChance: 0.2 });
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    svg.appendChild(el('path', { d: b.canopy, class: 'bt-fill', fill: '#6F8B4D', 'fill-opacity': '.22', transform: 'translate(5 4)' }));
    var parts = [];
    var c = el('path', { d: b.canopy, class: 'bt-draw', fill: 'none', stroke: '#1E1B16', 'stroke-width': '1.8', 'stroke-linejoin': 'round' });
    c.style.setProperty('--dur', '1.3s'); parts.push(c);
    b.trunk.forEach(function (d, i) { var p = el('path', { d: d, class: 'bt-draw', fill: 'none', stroke: '#1E1B16', 'stroke-width': '1.8', 'stroke-linecap': 'round' }); p.style.setProperty('--delay', (0.5 + i * 0.06) + 's'); parts.push(p); });
    b.roots.forEach(function (rt, i) { var p = el('path', { d: rt.d, class: 'bt-draw', fill: 'none', stroke: '#2E4C39', 'stroke-width': f1(rt.w * 0.9), 'stroke-linecap': 'round' }); p.style.setProperty('--delay', (0.85 + i * 0.035) + 's'); p.style.setProperty('--dur', '.9s'); parts.push(p); });
    var g = el('path', { d: b.ground, class: 'bt-draw', fill: 'none', stroke: '#1E1B16', 'stroke-width': '1.4', 'stroke-linecap': 'round' });
    g.style.setProperty('--delay', '.3s'); parts.push(g);
    parts.forEach(function (p) { svg.appendChild(p); });
    host.appendChild(svg);
    parts.forEach(setLen);
  }

  /* Divider: filled silhouette that stands on the footer; roots grow with scroll */
  var dividerSvg = null;
  function buildDivider() {
    var host = $('[data-banyan]');
    if (!host) return;
    host.innerHTML = '';
    var W = Math.max(320, host.clientWidth), H = Math.max(140, host.clientHeight);
    var narrow = W < 720;
    var b = makeBanyan({
      seed: 8, w: W, h: H,
      x0: W * (narrow ? 0.02 : 0.1), x1: W * (narrow ? 0.98 : 0.9),
      top: H * 0.02, base: H * 0.52, ground: H + 1, bumps: narrow ? 12 : 22,
      roots: narrow ? 22 : 54, strands: 7, trunkW: narrow ? 22 : 36, belly: H * 0.05, propChance: 0.22, leaves: narrow ? 40 : 110,
    });
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    svg.appendChild(el('path', { d: b.canopy, fill: '#6F8B4D', 'fill-opacity': '.35', transform: 'translate(-6 -5)' }));
    svg.appendChild(el('path', { d: b.canopy, fill: 'currentColor' }));
    var leafG = el('g', { fill: 'none', stroke: '#F3EBDD', 'stroke-opacity': '.22', 'stroke-width': '1.2', 'stroke-linecap': 'round' });
    b.leaves.forEach(function (d) { leafG.appendChild(el('path', { d: d })); });
    svg.appendChild(leafG);
    var trunkG = el('g', { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round' });
    b.trunk.forEach(function (d) { trunkG.appendChild(el('path', { d: d, 'stroke-width': narrow ? '5' : '7' })); });
    svg.appendChild(trunkG);
    var rootG = el('g', { fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round' });
    b.roots.forEach(function (rt) { var p = el('path', { d: rt.d, class: 'bt-draw', 'stroke-width': f1(rt.w * (narrow ? 1 : 1.2)) }); rootG.appendChild(p); });
    svg.appendChild(rootG);
    svg.appendChild(el('rect', { x: 0, y: H - 2, width: W, height: 4, fill: 'currentColor' }));
    host.appendChild(svg);
    $$('.bt-draw', svg).forEach(setLen);
    dividerSvg = svg;
    svg.style.setProperty('--p', reduceMotion ? 1 : 0);
  }

  /* Hanging roots for section tops */
  function buildRoots() {
    $$('[data-roots]').forEach(function (host) {
      host.innerHTML = '';
      var W = Math.max(200, host.clientWidth), H = Math.max(60, host.clientHeight);
      var n = +host.getAttribute('data-roots') || 12, r = rng(+host.getAttribute('data-seed') || 3);
      var maxLen = Math.min(H, +host.getAttribute('data-maxlen') || H);
      if (W < 600) n = Math.ceil(n * 0.55);
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      for (var i = 0; i < n; i++) {
        var x = (i + 0.5) * (W / n) + (r() - 0.5) * (W / n) * 0.8;
        var len = maxLen * (0.25 + r() * 0.75), w1 = (r() - 0.5) * 8, w2 = (r() - 0.5) * 8;
        var d = 'M' + f1(x) + ' -2 C' + f1(x + w1) + ' ' + f1(len * 0.35) + ' ' + f1(x + w2) + ' ' + f1(len * 0.7) + ' ' + f1(x + (r() - 0.5) * 5) + ' ' + f1(len);
        var p = el('path', { d: d, 'stroke-width': f1(0.8 + r() * 1.1), class: 'bt-draw' });
        svg.appendChild(p);
        if (r() < 0.35) {
          var fx = x + (r() - 0.5) * 4, fy = len * (0.4 + r() * 0.4);
          svg.appendChild(el('path', { d: 'M' + f1(fx) + ' ' + f1(fy) + ' q' + f1((r() - 0.5) * 10) + ' 8 ' + f1((r() - 0.5) * 6) + ' ' + f1(14 + r() * 20), 'stroke-width': '0.8', class: 'bt-draw' }));
        }
      }
      host.appendChild(svg);
      $$('.bt-draw', svg).forEach(function (p) {
        setLen(p);
        p.style.strokeDasharray = 'var(--len)';
        p.style.strokeDashoffset = 'calc(var(--len) * (1 - var(--p, 0)))';
      });
      svg.style.setProperty('--p', reduceMotion ? 1 : 0);
    });
  }

  buildDivider();
  buildRoots();
  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { buildDivider(); buildRoots(); moveInk(); tick(true); }, 200);
  });

  /* ======================================================================
     4. Intro → hero entrance
     ====================================================================== */
  $$('[data-hero]').forEach(function (n) {
    n.style.transitionDelay = (+n.getAttribute('data-hero') * 0.09) + 's';
  });
  var intro = $('#intro');
  var ready = false;
  function heroIn() {
    if (ready) return;
    ready = true;
    body.classList.add('is-ready');
    tick(true);
  }
  function leaveIntro() {
    if (!intro || intro.classList.contains('is-leaving')) return;
    intro.classList.add('is-leaving');
    store.set('btc-intro', '1');
    setTimeout(heroIn, 280);
    setTimeout(function () { intro.classList.add('is-gone'); }, 1050);
  }
  if (!intro || reduceMotion || store.get('btc-intro')) {
    if (intro) intro.classList.add('is-gone');
    requestAnimationFrame(function () { requestAnimationFrame(heroIn); });
  } else {
    buildIntroArt($('#intro-art'));
    body.classList.add('is-locked');
    requestAnimationFrame(function () { requestAnimationFrame(function () { intro.classList.add('is-playing'); }); });
    var introT = setTimeout(leaveIntro, 2500);
    $('#intro-skip').addEventListener('click', function () { clearTimeout(introT); leaveIntro(); });
    intro.addEventListener('transitionend', function (e) { if (e.target === intro) body.classList.remove('is-locked'); });
    setTimeout(function () { body.classList.remove('is-locked'); }, 3800);
  }

  /* ======================================================================
     5. Header: solid on scroll, hide on scroll-down
     ====================================================================== */
  var header = $('#header');
  var lastY = window.scrollY, navOpen = false;
  function headerState() {
    var y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    if (!navOpen) {
      if (y > 480 && y > lastY + 4) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 480) header.classList.remove('is-hidden');
    }
    root.style.setProperty('--hdr', header.classList.contains('is-hidden') ? '0px' : header.offsetHeight + 'px');
    lastY = y;
  }

  /* Mobile overlay */
  var burger = $('#burger'), overlay = $('#overlay-nav');
  function setNav(open) {
    navOpen = open;
    overlay.classList.toggle('is-open', open);
    body.classList.toggle('nav-open', open);
    body.classList.toggle('is-locked', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    overlay.setAttribute('aria-hidden', String(!open));
    if (open) header.classList.remove('is-hidden');
  }
  overlay.removeAttribute('hidden');
  overlay.setAttribute('aria-hidden', 'true');
  burger.addEventListener('click', function () { setNav(!navOpen); });
  $$('a', overlay).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && navOpen) { setNav(false); burger.focus(); } });

  /* Current section in nav */
  if ('IntersectionObserver' in window) {
    var navLinks = $$('.nav a');
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['story', 'menu', 'gallery', 'visit'].forEach(function (id) { var s = doc.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ======================================================================
     6. Scroll reveals & split headings
     ====================================================================== */
  $$('[data-split]').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--wi:' + i + '">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></span>';
    }).join(' ');
  });
  var revealEls = $$('[data-reveal], [data-split]');
  revealEls.forEach(function (n) {
    var sibs = $$(':scope > [data-reveal]', n.parentElement);
    var idx = sibs.indexOf(n);
    if (idx > 0) n.style.setProperty('--i', Math.min(idx, 6));
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (n) { ro.observe(n); });
  } else {
    revealEls.forEach(function (n) { n.classList.add('is-in'); });
  }

  /* ======================================================================
     7. Motion loop: parallax, roots, divider, scroll-to-top ring
     ====================================================================== */
  var speedEls = $$('[data-speed]');
  var depthScrollEls = $$('[data-depth-scroll]');
  var heroLayers = $$('#hero-art [data-depth]');
  var totop = $('#totop'), ring = $('.totop__ring');
  var mouse = { x: 0, y: 0, cx: 0, cy: 0 };
  var dirty = true;

  if (finePointer && !reduceMotion) {
    window.addEventListener('pointermove', function (e) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      dirty = true;
    }, { passive: true });
  }
  window.addEventListener('scroll', function () { dirty = true; }, { passive: true });

  function tick(force) {
    var vh = window.innerHeight, y = window.scrollY;
    var pk = window.innerWidth < 960 ? 0.35 : 1;
    headerState();

    if (!reduceMotion) {
      speedEls.forEach(function (n) {
        var r = (n.parentElement || n).getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * (+n.getAttribute('data-speed'));
        n.style.translate = '0 ' + (clamp(off, -70, 70) * pk).toFixed(1) + 'px';
      });
      depthScrollEls.forEach(function (n) {
        var r = n.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var t = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
        n.style.translate = '0 ' + (t * pk * (+n.getAttribute('data-depth-scroll'))).toFixed(1) + 'px';
      });
      if (heroLayers.length && y < vh * 1.2) {
        mouse.cx += (mouse.x - mouse.cx) * 0.08;
        mouse.cy += (mouse.y - mouse.cy) * 0.08;
        heroLayers.forEach(function (n) {
          var d = +n.getAttribute('data-depth');
          n.style.translate = (-mouse.cx * d).toFixed(2) + 'px ' + (-mouse.cy * d + y * d * -0.004).toFixed(2) + 'px';
        });
        if (Math.abs(mouse.x - mouse.cx) > 0.001 || Math.abs(mouse.y - mouse.cy) > 0.001) dirty = true;
      }
      if (ready) {
        $$('[data-roots] svg').forEach(function (s) {
          var r = s.getBoundingClientRect();
          var p = clamp((vh - r.top) / (vh * 0.55), 0, 1);
          s.style.setProperty('--p', p.toFixed(3));
        });
      }
      if (dividerSvg) {
        var dr = dividerSvg.getBoundingClientRect();
        dividerSvg.style.setProperty('--p', clamp((vh - dr.top) / (dr.height + vh * 0.35), 0, 1).toFixed(3));
      }
    }

    var max = doc.documentElement.scrollHeight - vh;
    var prog = max > 0 ? y / max : 0;
    if (totop) totop.classList.toggle('is-on', y > 600);
    if (ring) ring.style.strokeDashoffset = (144.5 * (1 - prog)).toFixed(1);
    if (force === true) dirty = true;
  }
  (function loop() {
    if (dirty) { dirty = false; tick(); }
    requestAnimationFrame(loop);
  })();

  /* ======================================================================
     8. Menu
     ====================================================================== */
  var TAB_LABELS = { breakfast: 'Breakfast', salads: 'Salads', toasties: 'Toasties', pies: 'Square pies', mains: 'Mains', drinks: 'Juices & shakes', desserts: 'Desserts' };
  var tabsEl = $('#menu-tabs'), listEl = $('#menu-list'), searchEl = $('#menu-search'), vegEl = $('#menu-veg'), featEl = $('#menu-featured');
  var ink = tabsEl ? $('.tabs__ink', tabsEl) : null;
  var state = { cat: 'all', q: '', veg: false };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  function hl(text) {
    var safe = esc(text);
    if (!state.q) return safe;
    var nq = norm(state.q), nt = norm(text), i = nt.indexOf(nq);
    if (i < 0) return safe;
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + state.q.length)) + '</mark>' + esc(text.slice(i + state.q.length));
  }
  var DIET_LABEL = { veg: 'Vegetarian', egg: 'Contains egg', nonveg: 'Non-vegetarian' };
  var TAG_LABEL = { spicy: 'Spicy', vegan: 'Vegan', gf: 'GF', 'dairy-free': 'Dairy-free' };
  function dietIcon(d) { return d ? '<i class="diet diet--' + d + '" role="img" aria-label="' + DIET_LABEL[d] + '"></i>' : ''; }

  function renderFeatured() {
    var f = MENU.featured;
    if (!featEl || !f) { if (featEl) featEl.remove(); return; }
    featEl.innerHTML =
      '<div class="featured__img ph"><img src="' + esc(f.img) + '"' + (f.remote ? ' data-remote="' + esc(f.remote) + '"' : '') + ' alt="' + esc(f.name) + '" loading="lazy" referrerpolicy="no-referrer"></div>' +
      '<div class="featured__body"><p class="label">' + esc(f.label || 'Featured') + '</p>' +
      '<h3 class="featured__name">' + dietIcon(f.diet) + esc(f.name) + '</h3>' +
      '<p>' + esc(f.desc) + '</p>' + (f.price ? '<p class="row__price">₹' + esc(f.price) + '</p>' : '') +
      '<p class="hand">ask us what’s fresh today</p></div>';
  }
  function renderTabs() {
    if (!tabsEl) return;
    MENU.categories.forEach(function (c) {
      var b = doc.createElement('button');
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); b.setAttribute('data-cat', c.id);
      b.textContent = TAB_LABELS[c.id] || c.title;
      tabsEl.insertBefore(b, ink);
    });
    var btns = $$('button', tabsEl);
    btns.forEach(function (b, i) {
      b.tabIndex = i === 0 ? 0 : -1;
      b.addEventListener('click', function () { selectTab(b, true); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, j = i;
        if (k === 'ArrowRight') j = (i + 1) % btns.length;
        else if (k === 'ArrowLeft') j = (i - 1 + btns.length) % btns.length;
        else return;
        e.preventDefault(); btns[j].focus(); selectTab(btns[j], false);
      });
    });
  }
  function selectTab(b, scroll) {
    $$('button', tabsEl).forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
    state.cat = b.getAttribute('data-cat');
    moveInk();
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    renderList();
    if (scroll) {
      var top = $('.menu__controls').getBoundingClientRect();
      var target = (featEl && state.cat === 'all' && !state.q) ? featEl : listEl;
      var tr = target.getBoundingClientRect();
      if (tr.top < top.bottom - 2 || tr.top > window.innerHeight * 0.7) {
        window.scrollTo({ top: window.scrollY + tr.top - top.bottom - 24, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }
  }
  function moveInk() {
    if (!ink || !tabsEl) return;
    var b = $('button[aria-selected="true"]', tabsEl);
    if (!b) return;
    ink.style.width = b.offsetWidth - 28 + 'px';
    ink.style.transform = 'translateX(' + (b.offsetLeft + 14) + 'px)';
  }
  function matches(it) {
    if (state.veg && it.diet !== 'veg') return false;
    if (!state.q) return true;
    var q = norm(state.q);
    return norm(it.name).indexOf(q) > -1 || norm(it.desc || '').indexOf(q) > -1;
  }
  function renderList() {
    if (!listEl) return;
    var html = '', shown = 0, idx = 0;
    MENU.categories.forEach(function (c) {
      if (state.cat !== 'all' && c.id !== state.cat) return;
      var items = c.items.filter(matches);
      if (!items.length) return;
      shown += items.length;
      html += '<section class="cat" aria-labelledby="cat-' + c.id + '"><header class="cat__head"><h3 class="h3" id="cat-' + c.id + '">' + esc(c.title) +
        ' <span class="cat__count">' + (items.length < 10 ? '0' : '') + items.length + '</span></h3>' +
        (c.note ? '<p class="cat__note">' + esc(c.note) + '</p>' : '') + '</header><div class="rows">';
      items.forEach(function (it) {
        var tags = (it.tags || []).map(function (t) {
          return t === 'favourite' ? '<b class="tag tag--fav" title="House favourite" aria-label="House favourite">★</b>' : '<span class="tag tag--' + t + '">' + (TAG_LABEL[t] || t) + '</span>';
        }).join('');
        var hasPrice = it.price !== null && it.price !== undefined && it.price !== '';
        html += '<article class="row" style="--i:' + Math.min(idx++, 20) + '"><div class="row__top">' + dietIcon(it.diet) +
          '<h4 class="row__name">' + hl(it.name) + '</h4>' + (tags ? '<span class="row__tags">' + tags + '</span>' : '') +
          (hasPrice ? '<span class="row__lead" aria-hidden="true"></span><span class="row__price">₹' + esc(it.price) + '</span>' : '') +
          '</div>' + (it.desc ? '<p class="row__desc">' + hl(it.desc) + '</p>' : '') + '</article>';
      });
      html += '</div></section>';
    });
    if (!shown) {
      html = '<p class="menu__empty">Nothing on the menu matches “' + esc(state.q) + '”.<span class="hand">try “salmon” or “pancakes”</span></p>';
    }
    listEl.innerHTML = html;
    if (featEl) featEl.style.display = (state.cat === 'all' || state.cat === 'salads') && !state.q && !(state.veg && MENU.featured && MENU.featured.diet !== 'veg') ? '' : 'none';
  }
  if (tabsEl) {
    renderFeatured(); renderTabs(); renderList();
    setTimeout(moveInk, 60);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(moveInk);
    var qT;
    searchEl.addEventListener('input', function () { clearTimeout(qT); qT = setTimeout(function () { state.q = searchEl.value.trim(); renderList(); }, 120); });
    vegEl.addEventListener('change', function () { state.veg = vegEl.checked; renderList(); });
  }

  /* ======================================================================
     9. Gallery filters, lightbox, cursor bubble
     ====================================================================== */
  var chips = $$('#gallery-filters .chip'), items = $$('#album .album__item');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      items.forEach(function (it) {
        var show = f === 'all' || it.getAttribute('data-cat') === f;
        it.classList.remove('is-showing');
        it.classList.toggle('is-hidden', !show);
        if (show) { void it.offsetWidth; it.classList.add('is-showing'); }
      });
      dirty = true;
    });
  });

  var lb = $('#lightbox'), lbImg = lb ? $('img', lb) : null, lbCap = lb ? $('figcaption', lb) : null, lbIdx = 0, lbList = [], lbReturn = null;
  function lbShow(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    var it = lbList[lbIdx], im = $('img', it);
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    var em = $('figcaption em', it);
    lbCap.textContent = em ? em.textContent : '';
  }
  function lbOpen(it) {
    lbList = items.filter(function (x) { return !x.classList.contains('is-hidden'); });
    lbReturn = doc.activeElement;
    lb.hidden = false;
    body.classList.add('is-locked');
    lbShow(lbList.indexOf(it));
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    $('.lightbox__close', lb).focus();
  }
  function lbClose() {
    lb.classList.remove('is-open');
    body.classList.remove('is-locked');
    setTimeout(function () { lb.hidden = true; }, 350);
    if (lbReturn) lbReturn.focus();
  }
  if (lb) {
    items.forEach(function (it) { $('.album__btn', it).addEventListener('click', function () { lbOpen(it); }); });
    $('.lightbox__close', lb).addEventListener('click', lbClose);
    $('.lightbox__nav--prev', lb).addEventListener('click', function () { lbShow(lbIdx - 1); });
    $('.lightbox__nav--next', lb).addEventListener('click', function () { lbShow(lbIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
      else if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      else if (e.key === 'Tab') {
        var f = $$('button', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  var cursor = $('#cursor');
  if (cursor && finePointer && !reduceMotion) {
    var cx = 0, cy = 0, tx = 0, ty = 0, running = false;
    var follow = function () {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursor.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) requestAnimationFrame(follow); else running = false;
    };
    doc.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      var on = !!(e.target.closest && e.target.closest('[data-cursor]'));
      if (on && !cursor.classList.contains('is-on')) { cx = tx; cy = ty; }
      cursor.classList.toggle('is-on', on);
      if (!running) { running = true; requestAnimationFrame(follow); }
    }, { passive: true });
    window.addEventListener('scroll', function () {
      if (!cursor.classList.contains('is-on')) return;
      var under = doc.elementFromPoint(tx, ty);
      if (!under || !under.closest('[data-cursor]')) cursor.classList.remove('is-on');
    }, { passive: true });
    doc.addEventListener('pointerleave', function () { cursor.classList.remove('is-on'); });
  }

  /* ======================================================================
     10. Contact form
     ====================================================================== */
  var form = $('#contact-form'), statusEl = $('#form-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.field', form).forEach(function (f) {
        var inp = $('input, textarea', f), bad = !inp.value.trim() || (inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()));
        f.classList.toggle('is-invalid', bad);
        if (bad && ok) { inp.focus(); ok = false; }
      });
      statusEl.classList.remove('is-error');
      if (!ok) { statusEl.textContent = 'Please fill in your name, a valid email and a message.'; statusEl.classList.add('is-error'); return; }

      var data = new FormData(form);
      var text = (data.get('reason') || 'Message') + ', from ' + data.get('name') + ' (' + data.get('email') + '):\n\n' + data.get('message');

      if (CFG.formEndpoint) {
        statusEl.textContent = 'Sending…';
        fetch(CFG.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error('bad');
            form.reset();
            statusEl.textContent = 'Thank you, your message is with us. We’ll reply soon.';
          })
          .catch(function () {
            statusEl.textContent = 'That didn’t go through. Please call us on ' + CFG.phoneDisplay + '.';
            statusEl.classList.add('is-error');
          });
      } else if (CFG.email) {
        window.location.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent((data.get('reason') || 'Hello') + ' · Banyan Tree Café') + '&body=' + encodeURIComponent(text);
        statusEl.textContent = 'Your email app should open with the message ready to send.';
      } else if (CFG.whatsapp) {
        window.open('https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
        statusEl.textContent = 'WhatsApp should open with your message ready to send.';
      } else {
        statusEl.textContent = 'Please call us on ' + CFG.phoneDisplay + '.';
      }
    });
  }
})();
