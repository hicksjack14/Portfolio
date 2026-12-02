/* Portfolio redesign layer. Everything new lives here + redesign.css so it can be dropped in or removed in one move.
   Hero role line, scroll cue and rights note. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cfg = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG : {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- 1. Hero role line: soft scramble between roles ---------- */
  function initRoles() {
    var node = document.getElementById('rolesText');
    if (!node) return;
    var roles = ['PRODUCER', 'TECHNICAL DIRECTOR', 'BUILDER', 'STORYTELLER'];
    var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var i = 0, busy = false;
    node.textContent = roles[0];
    if (reduce) { return; }              // static first role for reduced motion

    function scrambleTo(next) {
      busy = true;
      var from = node.textContent, len = Math.max(from.length, next.length), t0 = performance.now(), DUR = 620;
      (function tick(now) {
        var p = Math.min(1, (now - t0) / DUR), out = '';
        for (var c = 0; c < len; c++) {
          var settleAt = (c / len) * 0.7 + 0.15;           // letters resolve left to right
          if (p >= settleAt) out += next[c] || '';
          else out += (c < Math.max(from.length, next.length) && (next[c] || from[c])) === ' ' ? ' ' : GLYPHS[(Math.random() * 26) | 0];
        }
        node.textContent = out;
        if (p < 1) requestAnimationFrame(tick); else { node.textContent = next; busy = false; }
      })(t0);
    }
    setInterval(function () {
      if (document.hidden || busy) return;
      i = (i + 1) % roles.length;
      scrambleTo(roles[i]);
    }, 3200);
  }

  /* ---------- 6. Scroll cue previews the first projects ---------- */
  function initScrollPeek() {
    var peek = document.getElementById('scrollPeek'), btn = document.getElementById('scrollBtn');
    if (!peek || !cfg.projects) return;
    var picks = cfg.projects.slice(0, 3), i = 0;
    function render() {
      var p = picks[i];
      peek.textContent = '';
      peek.appendChild(document.createTextNode(p.title));
      peek.appendChild(el('i', null, p.role));
    }
    render();
    if (reduce) return;
    setInterval(function () {
      if (document.hidden) return;
      peek.classList.add('swap');
      setTimeout(function () { i = (i + 1) % picks.length; render(); peek.classList.remove('swap'); }, 260);
    }, 3600);
  }

  /* The fixed rights note says the same thing as the footer, so hide it
     while the footer is on screen instead of showing the line twice. */
  function initRightsNote() {
    var note = document.querySelector('.rights-note');
    var footer = document.querySelector('.site-footer');
    if (!note || !footer || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      note.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(footer);
  }

  function init() {
    initRoles(); initScrollPeek(); initRightsNote();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
