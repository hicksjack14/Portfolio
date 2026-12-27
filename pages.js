/* Role pages: one per job, drawn from SITE_CONFIG.pages. They sit on the main page's own field of dots:
   the logo you clicked glides to its new place, the title grows into the page, and Back undoes it.
   Each has an address (#/university-union), so Back, Forward, reload and direct links all work. */
(function () {
  var kit = window.stageKit, cfg = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.pages) || {}, root = document.documentElement;
  if (!kit) { root.classList.remove('rp-open'); return; }
  var el = kit.el, reduced = kit.reduced, EASE = 'cubic-bezier(.16,1,.3,1)';
  var pages = {}, homeTitle = document.title;
  Object.keys(cfg).forEach(function (g) { cfg[g].forEach(function (p, i) { pages[p.slug] = p; p.next = cfg[g][(i + 1) % cfg[g].length]; }); });
  var name = function (p) { return p.title.join(' '); };

  /* ---------- parts ---------- */
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function paras(text, cls) { var d = el('div', cls || 'rp-text'); [].concat(text).forEach(function (t) { d.appendChild(el('p', null, t)); }); return d; }
  function photo(p, sizes) {
    var f = el('figure', 'rp-photo'), m = el('img');
    m.width = p.w; m.height = p.h; m.loading = 'lazy'; m.decoding = 'async'; m.alt = p.alt || p.cap || ''; m.src = p.src;
    f.appendChild(m);
    if (p.cap) { m.alt = ''; f.appendChild(el('figcaption', null, p.cap)); }
    if (p.size) f.style.setProperty('--w', p.size + '%');
    f.style.setProperty('--ar', (p.w / p.h).toFixed(4));
    return f;
  }
  function h2(b) { return b.title ? el('h2', 'rp-h' + (b.keepCase ? ' st-case' : ''), b.title) : null; }
  function sec(cls) { return el('section', 'rp-sec ' + cls); }
  function out(t, href) { var a = el('a', 'st-go', t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }

  var draw = {
    say: function (b) { return add(sec('rp-say' + (b.side === 'right' ? ' rp-right' : '')), paras(b.say, 'rp-text rp-big')); },
    film: function (b, p) { return add(sec('rp-film'), kit.demo(b.film, name(p))); },
    photo: function (b) { return add(sec('rp-one'), photo(b.photo)); },
    strip: function (b) { var s = sec('rp-strip'); b.strip.forEach(function (p) { s.appendChild(photo(p)); s.lastChild.style.flexGrow = (p.w / p.h).toFixed(4); }); return s; },
    split: function (b, p) {
      var s = sec('rp-split' + (b.flip ? ' rp-flip' : '')), t = el('div', 'rp-side');
      add(t, h2(b), paras(b.text, 'rp-text rp-big'), b.demo && kit.demo(b.demo, name(p)), b.link && out(b.link[0], b.link[1]));
      if (b.wide) s.classList.add('rp-split--wide');
      var tall = b.split.demo && b.split.demo.tall;
      if (tall || (b.split.w && b.split.h > b.split.w)) s.classList.add('rp-split--tall');
      return add(s, b.split.demo ? kit.demo(b.split.demo, name(p)) : photo(b.split), t);
    },
    dots: function (b) {
      var s = el('section', 'rp-dots st-word'), k = el('div', 'st-stick'), slot = el('div', 'st-slot'), c = el('div', 'rp-cap');
      s.dataset.sym = b.dots; s.classList.add('rp-dots--' + b.dots.split(':')[0]);
      slot.setAttribute('aria-hidden', 'true');
      if (b.alt) slot.appendChild(el('span', 'rp-alt' + (b.keepCase ? ' st-case' : ''), b.alt));
      if (b.look) s.classList.add('rp-dots--' + b.look);
      if (b.labels) { var l = el('dl', 'rp-units'); b.labels.forEach(function (x) { add(l, add(el('div'), el('dt', null, x[0]), el('dd', null, x[1]))); }); }
      add(c, h2(b), b.text && paras(b.text));
      return add(s, add(k, add(el('div', 'rp-fig'), slot, l), c));
    },
    rows: function (b) {
      var s = sec('rp-rows' + (b.beside ? ' rp-rows--beside' : '')), body = el('div', 'rp-list');
      b.rows.forEach(function (r) { body.appendChild(add(el('div', 'rp-row'), el('h3', null, r[0]), el('p', null, r[1]))); });
      return add(s, add(el('div', 'rp-head'), h2(b), b.text && paras(b.text), b.beside && photo(b.beside)), body);
    },
    big: function (b) {
      var ul = el('ul', 'rp-names'); b.big.forEach(function (n) { ul.appendChild(el('li', null, n)); });
      ul.style.setProperty('--len', Math.max.apply(0, b.big.map(function (n) { return n.length; })));
      return add(sec('rp-bigs'), b.first && paras(b.first, 'rp-text rp-big rp-first'), ul, b.text && paras(b.text, 'rp-text rp-big'));
    },
    // clips with a heading and a line each; the first runs the full width
    shots: function (b, p, page) {
      var s = sec('rp-shots'), g = el('div', 'rp-shotgrid');
      b.shots.forEach(function (x) {
        var f = el('figure', 'rp-shot'), v = el('video');
        v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'none';
        v.width = x.w; v.height = x.h; v.poster = 'assets/demos/' + x.clip + '.jpg'; v.dataset.src = 'assets/demos/' + x.clip + '.mp4'; v.setAttribute('aria-label', x.alt);
        if (kit.reduced) v.controls = true;
        if (!kit.watch) { v.src = v.dataset.src; v.controls = true; }
        g.appendChild(add(f, v, add(el('figcaption'), el('h3', null, x.name), el('p', null, x.text))));
      });
      page._after.push(function () { var vs = [].slice.call(g.querySelectorAll('video')); if (kit.watch) vs.forEach(function (v) { kit.watch.observe(v); }); return function () { vs.forEach(function (v) { if (kit.watch) kit.watch.unobserve(v); v.pause(); }); }; });
      return add(s, add(el('div', 'rp-shothead'), h2(b), b.text && paras(b.text, 'rp-text rp-big')), g);
    },
    // an artist's run: her record on one side, then what happened, as lines on a bill
    bill: function (b) {
      var s = sec('rp-bill'), a = el('a', 'rp-sleeve'), m = el('img'), ol = el('ul', 'rp-billing');
      a.href = b.sleeve.href; a.target = '_blank'; a.rel = 'noopener'; m.alt = b.sleeve.alt; m.width = m.height = 1000;
      m.onload = function () { a.classList.add('on'); };
      fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(b.sleeve.find) + '&entity=song&limit=10').then(function (r) { return r.json(); }).then(function (d) {
        var hit = (d.results || []).filter(function (r) { return r.artistName === b.sleeve.artist && r.trackName === b.sleeve.track; })[0];
        if (hit) m.src = hit.artworkUrl100.replace('100x100', '1000x1000'); else a.remove();
      }).catch(function () { a.remove(); });
      b.bill.forEach(function (r) { ol.appendChild(add(el('li'), el('span', 'rp-billsmall', r[0]), el('b', null, r[1]), el('span', 'rp-billsmall', r[2]))); });
      return add(s, add(el('div', 'rp-billtop'), add(a, m, el('span', null, b.sleeve.cap)), add(el('div'), h2(b), paras(b.text, 'rp-text rp-big'))), ol);
    },
    list: function (b) {
      var ul = el('ul', 'rp-list'); b.list.forEach(function (t) { ul.appendChild(el('li', 'rp-line', t)); });
      return add(sec('rp-rows'), add(el('div', 'rp-head'), h2(b)), ul);
    },
    covers: function (b) {
      var s = sec('rp-covers'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Album covers: ' + b.covers.join(', '));
      b.covers.forEach(function (q) {
        var c = el('span', 'rp-cover'); s.appendChild(c);
        fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(q) + '&entity=album&limit=1').then(function (r) { return r.json(); }).then(function (d) {
          if (!d.results || !d.results[0]) return;
          var m = el('img'); m.alt = ''; m.onload = function () { c.classList.add('on'); }; m.src = d.results[0].artworkUrl100.replace('100x100', '500x500'); c.appendChild(m);
        }).catch(function () {});
      });
      return s;
    },
    showcase: function (b, p, page) { var s = sec('rp-case'); page._after.push(function () { return window.mountShowcase && window.mountShowcase(s, b.showcase, page); }); return s; },
    links: function (b) {
      var s = sec('rp-out'), r = el('div', 'rp-links');
      (b.links || []).forEach(function (l) { r.appendChild(out(l[0], l[1])); });
      if (r.firstChild) s.appendChild(r);
      if (b.skills) { var t = el('p', 'st-tools'); t.textContent = (b.skillsLabel || 'Skills') + ': ' + b.skills; s.appendChild(t); }
      return s;
    }
  };
  draw.skills = draw.links;
  var kinds = ['say', 'film', 'photo', 'strip', 'split', 'dots', 'rows', 'big', 'shots', 'bill', 'list', 'covers', 'showcase', 'links', 'skills'];

  function title(p, tag) {
    var h = el(tag, 'st-title rp-title' + (p.keepCase ? ' st-case' : ''));
    p.title.forEach(function (l, i) { if (i) h.appendChild(document.createTextNode(' ')); h.appendChild(el('span', null, l)); });
    // sized so the longest line fills its column, whatever the name
    h.style.setProperty('--len', Math.max.apply(0, p.title.map(function (l) { return l.length; }).concat(6)));
    return h;
  }

  function build(p) {
    var page = el('div', 'rp rp--' + p.slug); page.tabIndex = -1; page.setAttribute('role', 'region'); page.setAttribute('aria-labelledby', 'rpTitle');
    page._after = [];
    var bar = el('div', 'rp-bar'), back = el('a', 'rp-back', 'Back'); back.href = '#'; back.appendChild(el('i', 'st-sr', ' to the main page'));
    back.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); goBack(); });
    var nx = el('a', 'rp-skip'); nx.href = '#/' + p.next.slug; add(nx, document.createTextNode('Next: '), el('b', p.next.keepCase ? 'st-case' : null, name(p.next)));
    page.appendChild(add(bar, back, nx));

    var hero = el('header', 'rp-hero st-piece'); hero.dataset.sym = p.sym;
    var h = title(p, 'h1'); h.id = 'rpTitle';
    var copy = add(el('div', 'rp-copy'), h, el('p', 'st-role', p.role), el('p', 'rp-when', p.when), el('p', 'rp-lead', p.lead), p.go && out(p.go[0], p.go[1]));
    page.appendChild(add(hero, copy, el('div', 'st-slot')));

    p.blocks.forEach(function (b) { var k = kinds.find(function (n) { return b[n]; }); page.appendChild(draw[k](b, p, page)); });

    var end = el('a', 'rp-next st-piece'); end.href = '#/' + p.next.slug; end.dataset.sym = p.next.sym;
    page.appendChild(add(end, el('span', 'st-slot'), add(el('span', 'rp-copy'), el('span', 'st-role', 'Next'), title(p.next, 'span'), el('span', 'rp-when', p.next.role))));
    return page;
  }

  /* ---------- open and close ---------- */
  var behind = ['.skip-link', '.site-nav', '#landing', '#stage', '.site-footer'].map(function (s) { return document.querySelector(s); }).filter(Boolean);
  var now = null, page = null, opener = null, clean = [], playing = [], leaving = 0, tops = {}; // tops: how far down each page was left
  var homeOf = function (slug) { return document.querySelector('[data-page="' + slug + '"]'); };
  function fade(n, from, to, ms, delay) { return n.animate([{ opacity: from }, { opacity: to }], { duration: ms, delay: delay || 0, easing: 'ease-out', fill: 'backwards' }); }
  // The same words in two places: move the new one from where the old one was.
  function carry(target, from) {
    if (reduced || !target || !from || !from.box.width || from.box.bottom < 0 || from.box.top > innerHeight) return;
    var b = target.getBoundingClientRect(), k = from.size / parseFloat(getComputedStyle(target).fontSize);
    target.style.transformOrigin = '0 0';
    target.animate([{ transform: 'translate(' + (from.box.left - b.left) + 'px,' + (from.box.top - b.top) + 'px) scale(' + k + ')' }, { transform: 'none' }], { duration: 700, easing: EASE });
  }
  function spot(n) { return n ? { box: n.getBoundingClientRect(), size: parseFloat(getComputedStyle(n).fontSize) } : null; }

  function drop() { if (page) tops[now] = page.scrollTop; clean.forEach(function (f) { if (f) f(); }); clean = []; if (page) { if (kit.watch) page.querySelectorAll('.st-demo video').forEach(function (v) { kit.watch.unobserve(v); v.pause(); }); page.remove(); } page = null; }

  function open(slug, by, still) {
    var p = pages[slug], from = null, was = now;
    if (by) { var h = by.closest('.st-row,.st-piece'); from = spot(h && h.querySelector('.rp-title,.st-title,h3')); }
    if (!was) opener = by && !by.closest('.rp') ? by : null;
    drop();
    now = slug; page = build(p);
    document.body.insertBefore(page, document.getElementById('demoPlayer'));
    root.classList.add('rp-open');
    behind.forEach(function (n) { n.inert = true; });
    if (!was) playing = [].filter.call(document.querySelectorAll('.st-peek video'), function (v) { return !v.paused; });
    document.querySelectorAll('#stage video').forEach(function (v) { v.pause(); });
    document.title = name(p) + ', Jack Hicks';
    clean = page._after.map(function (f) { return f(); });
    if (window._dotsScope) window._dotsScope(page);
    page.focus({ preventScroll: true });
    if (!by && !still && tops[slug]) { page.scrollTop = tops[slug]; fade(page, 0, 1, 250); return; } // Back and Forward keep your place
    if (still) return;
    if (reduced) { fade(page, 0, 1, 200); return; }
    carry(page.querySelector('.rp-title'), from);
    page.querySelectorAll('.rp-bar,.rp-hero .rp-copy>:not(.rp-title)').forEach(function (n) { fade(n, 0, 1, 380, 180); });
    if (!from) fade(page.querySelector('.rp-title'), 0, 1, 380);
  }

  function close() {
    var slug = now, home = homeOf(slug), from = spot(page.querySelector('.rp-title')), same = opener && opener.isConnected && opener.getAttribute('href') === '#/' + slug;
    drop(); now = null;
    root.classList.remove('rp-open'); document.title = homeTitle;
    behind.forEach(function (n) { n.inert = false; });
    // back to where you were; if you moved on to another job (or came straight here), to that job's stop
    if (!same && home) scrollTo({ top: scrollY + home.getBoundingClientRect().top + Math.max(0, home.offsetHeight - innerHeight) * .4, behavior: 'instant' });
    if (window._dotsScope) window._dotsScope();
    var to = same ? opener : home && home.querySelector('.st-go'), at = to && to.closest('.st-row,.st-piece');
    if (to) to.focus({ preventScroll: true });
    opener = null;
    setTimeout(function () { if (!now) history.scrollRestoration = 'auto'; }, 400);
    if (!reduced) { ['#stage', '.site-nav', '#landing'].forEach(function (s) { var n = document.querySelector(s); if (n) fade(n, 0, 1, 320); }); if (at) carry(at.querySelector('.st-title,h3'), from); }
    playing.forEach(function (v) { var r = v.play(); if (r) r.catch(function () {}); }); playing = [];
    if (kit.watch) document.querySelectorAll('#stage video').forEach(function (v) { if (!v.dataset.src || v.closest('.st-peek')) return; kit.watch.unobserve(v); kit.watch.observe(v); });
  }

  /* ---------- addresses ---------- */
  function here() { var m = location.hash.match(/^#\/([\w-]+)$/); return m && pages[m[1]] ? m[1] : null; }
  function depth() { return (history.state && history.state.rp) || 0; }
  function show(by, still) { var s = here(); leaving = 0; if (s === now) return; if (kit.playerOpen()) kit.closePlayer(true); if (s) open(s, by, still); else if (now) close(); }
  function goBack() {
    var d = depth(); if (Date.now() - leaving < 800) return; leaving = Date.now(); // a second press must not go back twice
    if (d) history.go(-d); else { history.replaceState(null, '', location.pathname + location.search); show(); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var slug = a.getAttribute('href').slice(2); if (!pages[slug]) return;
    e.preventDefault();
    if (slug === now) return;
    var d = now && !depth() ? 0 : depth() + 1; // arrived by a direct link: keep that one entry
    history.scrollRestoration = 'manual'; // close() decides where the main page lands, not the browser
    history[d ? 'pushState' : 'replaceState'](d ? { rp: d } : null, '', '#/' + slug);
    show(a);
  });
  addEventListener('popstate', function () { show(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && now && !kit.playerOpen() && !e.defaultPrevented) goBack(); });
  if (here()) show(null, true); else root.classList.remove('rp-open');
})();
