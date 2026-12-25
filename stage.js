/* Draws the Work and Personal Work stops from SITE_CONFIG.stage, runs the small demos, and opens the
   full-screen player. The dots themselves live in dots.js. */
(function () {
  var cfg = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.stage) || { work: [], personal: [] };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DEMOS = 'assets/demos/';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- small demos: load when near, play when seen, pause when gone ---------- */
  var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (!e.isIntersecting) { v.pause(); return; }
      if (!v.src) v.src = v.dataset.src;
      if (!reduced) { var p = v.play(); if (p) p.catch(function () {}); }
    });
  }, { rootMargin: '10% 0px' }) : null;

  function demo(d, title) {
    var box = el(d.full ? 'button' : 'a', 'st-demo' + (d.tall ? ' st-demo--tall' : '') + (d.full ? '' : ' st-demo--link'));
    if (d.full) box.type = 'button';
    else { box.href = d.href; box.target = '_blank'; box.rel = 'noopener'; }
    var media;
    if (d.mini) {
      media = el('video');
      media.muted = media.loop = media.playsInline = true;
      media.setAttribute('muted', ''); media.setAttribute('playsinline', '');
      media.preload = 'none'; media.poster = DEMOS + d.img; media.dataset.src = DEMOS + d.mini;
      media.tabIndex = -1; media.setAttribute('aria-hidden', 'true');
      if (seen) seen.observe(media);
    } else {
      media = el('img'); media.src = DEMOS + d.img; media.alt = d.alt || ''; media.loading = 'lazy'; media.decoding = 'async';
    }
    media.width = d.tall ? 480 : 960; media.height = d.tall ? 854 : 540;
    box.appendChild(media);
    var label = el('span', null, d.label);
    label.appendChild(el('i', 'st-sr', ', ' + title));
    box.appendChild(label);
    // A clip that is missing on the server takes its whole box with it, so no dead frame is left behind.
    [d.mini || d.img, d.full].filter(Boolean).forEach(function (f) {
      fetch(DEMOS + f, { method: 'HEAD' }).then(function (r) {
        if (r.ok || !box.parentNode) return;
        var act = box.parentNode, copy = act.parentNode;
        box.remove();
        while (act.firstChild) copy.insertBefore(act.firstChild, act);
        act.remove(); copy.classList.remove('st-copy--tall');
      }).catch(function () {});
    });
    if (d.full) box.addEventListener('click', function () { openPlayer(box, media, DEMOS + d.full, title); });
    return box;
  }

  function piece(p, flip) {
    var a = el('article', 'st-piece' + (p.short ? ' st-piece--short' : '') + (flip ? ' st-flip' : ''));
    a.dataset.sym = p.sym; if (p.page) a.dataset.page = p.page;
    var stick = el('div', 'st-stick'), copy = el('div', 'st-copy' + (p.demo && p.demo.tall ? ' st-copy--tall' : ''));
    stick.appendChild(el('div', 'st-slot'));
    copy.appendChild(el('h3', 'st-title' + (p.keepCase ? ' st-case' : ''), p.title));
    copy.appendChild(el('p', 'st-role', p.role));
    if (p.text) copy.appendChild(el('p', 'st-body', p.text));
    if (p.items) { var ol = el('ol', 'st-items'); p.items.forEach(function (t) { ol.appendChild(el('li', null, t)); }); copy.appendChild(ol); }
    if (p.chips) { var ul = el('ul', 'st-chips'); p.chips.forEach(function (t) { ul.appendChild(el('li', null, t)); }); copy.appendChild(ul); }
    var act = el('div', 'st-act');
    if (p.demo) act.appendChild(demo(p.demo, p.title));
    if (p.page) {
      var b = el('a', 'st-go', p.pageLabel); b.href = '#/' + p.page;
      b.appendChild(el('i', 'st-sr', ', ' + p.title));
      (p.demo ? act : copy).appendChild(b);
    }
    if (p.photo) {
      var ph = el('img', 'st-photo'); ph.src = p.photo[0]; ph.alt = p.photo[1]; ph.loading = 'lazy'; ph.decoding = 'async';
      act.classList.add('st-act--photo'); act.appendChild(ph);
    }
    if (p.href) { var go = el('a', 'st-go', p.hrefLabel); go.href = p.href; copy.appendChild(go); }
    if (p.demo) copy.appendChild(act);
    stick.appendChild(copy); a.appendChild(stick);
    return a;
  }
  function list(id, items, start) {
    var host = document.getElementById(id);
    if (host) items.forEach(function (p, i) { host.appendChild(piece(p, (i + start) % 2 === 1)); });
  }
  list('workList', cfg.work, 0);
  list('personalList', cfg.personal, 1);

  /* ---------- resume: the row you point at (or scroll to) owns the left side, logo on top and its media below ---------- */
  var rows = [].slice.call(document.querySelectorAll('.st-row')), host = document.getElementById('resumePeeks'), picked = null, pickedAt = 0, shown = null, peeks = {};
  function peek(sym, r) {
    var box = el('div', 'st-peek' + (r.tall ? ' st-peek--tall' : '') + (r.photos && r.photos.length > 1 ? ' st-peek--two' : '') + (r.clip || r.photos || r.badges ? '' : ' st-peek--text'));
    box.inert = true;
    if (r.clip) {
      var v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.preload = 'none'; v.poster = DEMOS + r.poster; v.dataset.src = DEMOS + r.clip; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); box.appendChild(v);
    }
    (r.photos || []).forEach(function (p) { var m = el('img'); m.src = 'assets/resume/' + p[0]; m.alt = p[1]; m.loading = 'lazy'; m.decoding = 'async'; box.appendChild(m); });
    if (r.badges) {
      var g = el('div', 'st-certs');
      r.badges.forEach(function (b) {
        var a = el('a'); a.href = 'https://academy.claude.com/verify/' + b[2]; a.target = '_blank'; a.rel = 'noopener';
        var m = el('img'); m.src = 'assets/certs/' + b[0]; m.alt = b[1] + ', verify this badge'; m.width = 440; m.height = 432; m.loading = 'lazy'; a.appendChild(m); g.appendChild(a);
      });
      box.appendChild(g);
    }
    if (r.text) box.appendChild(el('p', null, r.text));
    host.appendChild(box); peeks[sym] = box;
  }
  if (host) Object.keys(cfg.resume || {}).forEach(function (k) { peek(k, cfg.resume[k]); });
  function showRow(row) {
    if (row === shown) return; shown = row;
    Object.keys(peeks).forEach(function (k) {
      var b = peeks[k], on = !!row && row.dataset.sym === k, v = b.querySelector('video');
      b.classList.toggle('on', on); b.inert = !on;
      if (!v) return;
      if (!on) { v.pause(); return; }
      if (!v.src) v.src = v.dataset.src;
      if (!reduced) { var p = v.play(); if (p) p.catch(function () {}); }
    });
  }
  function pick(row) {
    picked = row; pickedAt = scrollY;
    if (document.documentElement.classList.contains('no-dots')) { rows.forEach(function (w) { w.classList.toggle('on', w === row); }); showRow(row); }
  }
  // a pick lasts until you point at another row or scroll on, so you can move across to the badges
  window._resumePick = function () { if (picked && Math.abs(scrollY - pickedAt) > 140) picked = null; return picked; };
  window._resumeShow = showRow;
  // A row with a page of its own: its name is the way in. The arrow shows on the row you are on.
  var pageOf = {}; cfg.work.forEach(function (p) { if (p.page) pageOf[p.sym] = p.page; });
  rows.forEach(function (w) {
    var to = pageOf[w.dataset.sym], name = w.querySelector('h3'), hold = w;
    if (to) {
      hold = el('a', 'st-in', name.textContent); hold.href = '#/' + to; hold.appendChild(el('i', 'st-sr', ', open the page'));
      name.textContent = ''; name.appendChild(hold);
    } else w.tabIndex = 0;
    w.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(w); });
    w.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && picked !== w) pick(w); });
    hold.addEventListener('focus', function () { if (hold.matches(':focus-visible')) pick(w); });
    w.addEventListener('click', function () { pick(w); });
  });

  /* ---------- full-screen player: the small demo grows into it ---------- */
  var player = document.getElementById('demoPlayer'), pv = player && player.querySelector('video'), from = null;
  function swap(fn) { if (document.startViewTransition && !reduced) document.startViewTransition(fn); else fn(); }
  function openPlayer(btn, mini, src, title) {
    if (!player || !player.showModal) { window.open(src, '_blank'); return; }
    from = mini;
    mini.style.viewTransitionName = 'demo';
    pv.style.viewTransitionName = 'none';
    pv.poster = mini.poster || ''; pv.src = src;
    player.setAttribute('aria-label', title + ' demo');
    swap(function () {
      mini.style.viewTransitionName = ''; pv.style.viewTransitionName = '';
      document.documentElement.classList.add('st-lock');
      player.showModal();
    });
    var p = pv.play(); if (p) p.catch(function () {});
  }
  function closePlayer(at) {
    pv.pause();
    (at === true ? function (f) { f(); } : swap)(function () { // at once when its page is going away
      pv.style.viewTransitionName = 'none';
      player.close();
      document.documentElement.classList.remove('st-lock');
      if (from) from.style.viewTransitionName = 'demo';
    });
    setTimeout(function () {
      if (from) from.style.viewTransitionName = '';
      pv.style.viewTransitionName = '';
      if (!player.open) { pv.removeAttribute('src'); pv.load(); }
    }, 650);
  }
  if (player) {
    player.querySelector('.st-close').addEventListener('click', closePlayer);
    player.addEventListener('cancel', function (e) { e.preventDefault(); closePlayer(); });
  }

  // pages.js builds its clips with the same parts
  window.stageKit = { el: el, demo: demo, watch: seen, reduced: reduced, playerOpen: function () { return !!(player && player.open); }, closePlayer: closePlayer };

  /* ---------- nav: current section, and out of the hero's way on phones ---------- */
  var links = [].slice.call(document.querySelectorAll('.site-nav a'));
  var secs = links.map(function (a) { return document.querySelector(a.hash); });
  var queued = false;
  function mark() {
    queued = false;
    var cur = null;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.5) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    document.documentElement.classList.toggle('st-top', scrollY < innerHeight * 0.6);
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
})();
