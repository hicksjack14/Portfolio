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
    var box = el(d.full ? 'button' : 'a', 'st-demo' + (d.tall ? ' st-demo--tall' : ''));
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
    a.dataset.sym = p.sym;
    var stick = el('div', 'st-stick'), copy = el('div', 'st-copy' + (p.demo && p.demo.tall ? ' st-copy--tall' : ''));
    stick.appendChild(el('div', 'st-slot'));
    copy.appendChild(el('h3', 'st-title' + (p.keepCase ? ' st-case' : ''), p.title));
    copy.appendChild(el('p', 'st-role', p.role));
    copy.appendChild(el('p', 'st-body', p.text));
    var act = el('div', 'st-act');
    if (p.demo) act.appendChild(demo(p.demo, p.title));
    if (p.story) {
      var b = el('button', 'st-go', p.storyLabel); b.type = 'button';
      b.appendChild(el('i', 'st-sr', ', ' + p.title));
      b.addEventListener('click', function () { if (window.openStory) window.openStory(p.story, b); });
      (p.demo ? act : copy).appendChild(b);
    }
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
  function closePlayer() {
    pv.pause();
    swap(function () {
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
