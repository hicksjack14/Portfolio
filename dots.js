/* One field of square dots for the whole page. It starts as the site's wave. Each section names a symbol
   (data-sym); as it scrolls in, dots lift off the wave and build that symbol inside the section's .st-slot.
   To add a project: put a picture in assets/dots/ and name it in config.js. Nothing here needs to change. */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = function () { return innerWidth <= 820; };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (t) { return t * t * (3 - 2 * t); };

  var canvas = document.getElementById('dots');
  var root = document.documentElement;
  // No WebGL: show each symbol as a plain picture instead (stage.css)
  function plain() {
    root.classList.add('no-dots'); root.classList.remove('intro');
    var show = function (r) { $('[data-sym]', r).forEach(function (e) { var sl = e.querySelector('.st-slot'); if (sl) sl.style.backgroundImage = e.dataset.sym.indexOf(':') < 0 ? 'url(' + src4(e.dataset.sym) + ')' : 'none'; }); };
    show(); window._dotsScope = function (r) { if (r) show(r); };
  }
  function src4(id) { return ('assets/dots/' + id + ({ lineup: '.svg', 'song-universe': '.svg', crates: '.svg', basement: '.svg', runlab: '.svg', claude: '.svg' }[id] || (id.indexOf('wf-') === 0 ? '.svg' : '.png'))) + '?v=13'; }
  if (!canvas || typeof THREE === 'undefined') { plain(); return; }

  /* ---------- stage ---------- */
  var N = phone() ? 2600 : 4200;
  var GX = 40, GY = 60, SEP = 150, DIST = 900, FOV = 60;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 1, 10000);
  camera.position.set(0, 355, 1220);
  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false }); } catch (e) { plain(); return; }
  var W, H, K; // K = world units per css pixel on the symbol plane
  function size() {
    var c = renderer.domElement; W = c.clientWidth; H = c.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    K = 2 * DIST * Math.tan(FOV * Math.PI / 360) / H;
  }
  size();

  // Wave grid, then which of its on-screen dots lift off. Every other one stays, so the floor never disappears.
  var grid = [], src = [], v3 = new THREE.Vector3();
  camera.updateMatrixWorld();
  for (var ix = 0; ix < GX; ix++) for (var iy = 0; iy < GY; iy++) {
    var g = { x: ix * SEP - GX * SEP / 2, z: iy * SEP - GY * SEP / 2, ix: ix, iy: iy };
    grid.push(g);
    v3.set(g.x, 0, g.z).project(camera);
    g.sx = v3.x;
    if (v3.z < 1 && g.z < 1000 && Math.abs(v3.x) < 1.15 && v3.y > -1.15 && (ix + iy) % 2) src.push(g);
  }
  src.sort(function (a, b) { return a.sx - b.sx; });
  var used = new Set(src), stay = grid.filter(function (g) { return !used.has(g); });
  var TOTAL = N + stay.length;
  var F = function (n) { return new Float32Array(TOTAL * n); };
  var home = F(4), kind = F(3), tA = F(3), tB = F(3), cA = F(3), cB = F(3);
  var lead = new Set();
  for (var i = 0; i < TOTAL; i++) {
    var fly = i < N, o = fly ? src[Math.floor(i / N * src.length)] : stay[i - N];
    home.set([o.x, o.z, o.ix, o.iy], i * 4);
    var first = !lead.has(o); lead.add(o);
    kind.set([fly ? 1 : 0, first ? 1 : 0, Math.random()], i * 3); // can fly, visible in the wave, noise
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(F(3), 3));
  var attr = function (n, a, s) { var b = new THREE.BufferAttribute(a, s); geo.setAttribute(n, b); return b; };
  attr('home', home, 4); attr('kind', kind, 3);
  var at = { A: attr('tA', tA, 3), B: attr('tB', tB, 3) }, ac = { A: attr('cA', cA, 3), B: attr('cB', cB, 3) };
  var u = {
    time: { value: 0 }, dpr: { value: 1 }, hh: { value: 0 }, amp: { value: 1 }, dim: { value: 1 },
    wA: { value: 0 }, wB: { value: 0 }, ctrA: { value: new THREE.Vector3() }, ctrB: { value: new THREE.Vector3() },
    sclA: { value: 1 }, sclB: { value: 1 }, dotA: { value: 4 }, dotB: { value: 4 }, ink: { value: new THREE.Vector3(240 / 255, 237 / 255, 232 / 255) }, mono: { value: 0 }, bg: { value: new THREE.Vector3(13 / 255, 13 / 255, 15 / 255) }, beat: { value: 0 }, nA: { value: 0 }, nB: { value: 0 },
    hA: { value: 0 }, hB: { value: 0 }, flip: { value: 0 }, pour: { value: 0 }, calm: { value: 0 }, nh: { value: 1 }, ring: { value: 1e5 }, ringA: { value: 0 },
    mouse: { value: new THREE.Vector3(0, 0, 0) }, push: { value: new THREE.Vector3(1e5, 1e5, 0) }
  };
  var mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: u,
    vertexShader: [
      'uniform float time,dpr,hh,amp,dim,wA,wB,sclA,sclB,dotA,dotB,mono,beat,nA,nB,hA,hB,flip,pour,calm,nh,ring,ringA;uniform vec3 ctrA,ctrB,mouse,push,ink,bg;',
      // With a song on, logos keep their own colors. Plain white marks and lettering take the song's text color,
      // and any dot too close to the background color leans toward the text color so it can still be seen.
      'vec3 keep(vec3 c,float n){float near=1.-smoothstep(.1,.24,distance(c,bg));return mix(c,mix(mix(c,ink,.7*near),ink,n),mono);}',
      'attribute vec4 home;attribute vec3 kind,tA,tB,cA,cB;varying vec4 vC;varying float vS,vP;',
      // each dot has its own start time: a crest that runs along the symbol, plus a little noise
      'float go(float w,vec3 t){float d=clamp((t.x+.5)*.38+(.5-t.y)*.12+kind.z*.22,0.,.62);return smoothstep(0.,1.,clamp((w*1.62-d),0.,1.));}',
      'vec3 at(vec3 t,vec3 c,float s){vec3 p=c+vec3(t.xy*s,0.);',
      '  float r=sin(time*.3+t.x*5.)+sin(time*.22-t.y*4.);p.z+=r*(11.+42.*beat)*(1.-calm);p.xy=c.xy+(p.xy-c.xy)*(1.+.035*beat);',
      '  vec2 dm=p.xy-push.xy;float q=exp(-dot(dm,dm)/(push.z*push.z+1.))*step(1.,push.z)*(1.-calm);p.xy+=normalize(dm+.001)*q*46.;p.z+=q*120.;return p;}',
      'void main(){',
      '  float h=(sin((home.z+time)*.3)*50.+sin((home.w+time)*.5)*50.)*amp;',
      '  vec3 w=vec3(home.x,h,home.y);vec2 rd=w.xz-mouse.xy;w.y+=exp(-dot(rd,rd)/270400.)*110.*mouse.z;',
      // opening: one ring runs out from under the name, lifting the floor and switching it on as it passes
      '  float rr=length(home.xy-vec2(0.,320.)),re=(rr-ring)/190.;w.y+=exp(-re*re)*ringA;float lit=1.-smoothstep(ring-260.,ring+160.,rr);',
      '  float okA=kind.x*step(.001,tA.z),okB=kind.x*step(.001,tB.z);',
      '  float a=go(wA,tA)*okA,b=go(wB,tB)*okB;vec3 pA=at(tA,ctrA,sclA);',
      // opening: the name lets go (bottom of each letter first), drops to the floor, then runs out to its place in the wave
      '  float pp=clamp(pour*1.5-kind.z*.32-clamp(tA.y/nh+.5,0.,1.)*.18,0.,1.),fl=min(pp/.4,1.),sp=smoothstep(.36,1.,pp);fl*=fl;',
      '  pA.y=mix(pA.y,6.,fl);pA.x+=(fract(kind.z*37.)-.5)*60.*fl;pA.z+=(fract(kind.z*91.)-.5)*150.*fl;a*=1.-sp;float s=a+b;if(s>1.){a/=s;b/=s;s=1.;}',
      '  vec3 p=w*(1.-s)+pA*a+at(tB,ctrB,sclB)*b;',
      '  float arc=4.*s*(1.-s);p.y+=arc*(40.+kind.z*90.);p.x+=arc*(kind.z-.5)*160.;',
      '  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;',
      '  float ws=7.*dpr*hh/max(-mv.z,1.);',
      '  float zA=mix(tA.z,mix(tA.z,1.2-tA.z,flip),hA),zB=mix(tB.z,mix(tB.z,1.2-tB.z,flip),hB);',
      '  float ss=(dotA*zA*a+dotB*zB*b)/max(s,.001)*dpr*(900./max(-mv.z,1.));',
      '  vec3 sc=(keep(cA,nA)*a+keep(cB,nB)*b)/max(s,.001);ss*=1.+.1*beat;',
      '  vS=mix(ws,ss,s);vP=ceil(vS)+2.;gl_PointSize=vP;',
      '  float fade=1.-smoothstep(2200.,5200.,-mv.z);',
      '  float wa=.45*fade*mix(kind.y,1.,smoothstep(0.,.1,s))*mix(1.,dim,1.-s)*lit;',
      '  vC=vec4(mix(ink,sc,smoothstep(.15,.8,s)),mix(wa,1.,smoothstep(.1,.9,s)));',
      '}'].join('\n'),
    fragmentShader: 'varying vec4 vC;varying float vS,vP;void main(){vec2 q=clamp(vS*.5+.5-abs(gl_PointCoord-.5)*vP,0.,1.);gl_FragColor=vec4(vC.rgb,vC.a*q.x*q.y);}'
  });
  var pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);

  /* ---------- symbols: sample any picture or word into N dots on a square lattice ---------- */
  var lib = {};
  // halftone portraits: one ink color, dot size carries the light
  var halftone = { face: 1 };
  function sample(cv, tone, exact) {
    var w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, m = Math.max(w, h);
    function run(step, keep) {
      var out = keep ? [] : 0, half = step / 2, n = 4;
      for (var y = half; y < h; y += step) for (var x = half; x < w; x += step) {
        var hit = 0, r = 0, gr = 0, bl = 0;
        for (var j = 0; j < n; j++) for (var q = 0; q < n; q++) {
          var px = Math.min(w - 1, (x - half + (q + .5) * step / n) | 0), py = Math.min(h - 1, (y - half + (j + .5) * step / n) | 0), o = (py * w + px) * 4;
          if (d[o + 3] > 150 && (tone || d[o] + d[o + 1] + d[o + 2] > 110)) { hit++; r += d[o]; gr += d[o + 1]; bl += d[o + 2]; }
        }
        if (hit < n * n * .34) continue;
        if (!keep) { out++; continue; }
        if (tone) { out.push([(x - w / 2) / m, -(y - h / 2) / m, .18 + .84 * r / hit / 255, .941, .929, .91]); continue; }
        out.push([(x - w / 2) / m, -(y - h / 2) / m, .55 + .45 * hit / (n * n), r / hit / 255, gr / hit / 255, bl / hit / 255]);
      }
      return out;
    }
    var lo = 1.5, hi = 80;
    for (var t = 0; t < 22; t++) { var mid = (lo + hi) / 2; if (run(mid) >= (exact || N + 1)) lo = mid; else hi = mid; }
    if (exact) hi = lo;
    var p = run(hi, true);
    if (exact) { p.sort(function (a, b) { return b[2] - a[2]; }); p.length = Math.min(p.length, exact); } // the thinnest edge dots go, so the count is true
    p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    // plain = no real color of its own (white marks and lettering)
    var sat = p.reduce(function (t, q) { return t + Math.max(q[3], q[4], q[5]) - Math.min(q[3], q[4], q[5]); }, 0) / p.length;
    return { p: p, step: hi / m, w: w / m, h: h / m, plain: sat < .12 ? 1 : 0, tone: tone ? 1 : 0 };
  }
  function fromImg(id, url) {
    return new Promise(function (res) {
      var im = new Image(); im.onload = function () {
        var s = 720 / Math.max(im.width, im.height), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
        var cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, cv.width, cv.height); lib[id] = sample(cv, halftone[id]); if (id === 'olered') lib[id].plain = 0; /* a drawn face: inking it would turn it into a negative */ res();
      }; im.onerror = res; im.src = url;
    });
  }
  function fromWord(id) {
    // "word:ONE|TWO" is lettering. "count:700:+700" is lettering made of exactly 700 dots.
    var c0 = id.match(/^count:(\d+):(.+)$/), lines = (c0 ? c0[2] : id.slice(5)).split('|'), cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
    var font = '900 300px "Barlow Condensed"'; c.font = font;
    var w = Math.max.apply(0, lines.map(function (l) { return c.measureText(l).width + l.length * 10; }));
    cv.width = w + 8; cv.height = lines.length * 246 + 6; c.font = font; c.fillStyle = '#F0EDE8'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if ('letterSpacing' in c) c.letterSpacing = '8px';
    lines.forEach(function (l, i) { c.fillText(l, cv.width / 2 + 4, i * 246 + 216); });
    lib[id] = sample(cv, 0, c0 && Math.min(+c0[1], N));
  }
  // "bars:500,450:25": solid blocks of dots, side by side, one dot per unit, each row 25 wide
  function fromBars(id) {
    var q = id.split(':'), vals = q[1].split(',').map(Number), wide = +q[2], gap = 6, cols = vals.length * wide + (vals.length - 1) * gap;
    var tall = Math.ceil(Math.max.apply(0, vals) / wide), m = Math.max(cols, tall), p = [], ink = [[.435, .784, .91], [.847, .925, .42]];
    vals.forEach(function (v, b) { for (var i = 0; i < v; i++) p.push([(b * (wide + gap) + i % wide + .5 - cols / 2) / m, (Math.floor(i / wide) + .5 - tall / 2) / m, 1].concat(ink[b % 2])); });
    p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    lib[id] = { p: p, step: 1 / m, w: cols / m, h: tall / m, plain: 0, tone: 0 };
  }
  // "feeds:4": a wall of camera feeds, the third one live
  function fromFeeds(id) {
    var cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true }), w = 480, h = 270, g = 44;
    cv.width = w * 2 + g; cv.height = h * 2 + g; c.font = '900 230px "Barlow Condensed"'; c.textAlign = 'center';
    for (var i = 0; i < 4; i++) {
      var x = (i % 2) * (w + g), y = (i >> 1) * (h + g), live = i === 2;
      c.fillStyle = c.strokeStyle = live ? '#C9A227' : '#F0EDE8'; c.lineWidth = 18;
      if (live) { c.fillRect(x, y, w, h); c.globalCompositeOperation = 'destination-out'; } else c.strokeRect(x + 9, y + 9, w - 18, h - 18);
      c.fillText(i + 1, x + w / 2, y + 215); c.globalCompositeOperation = 'source-over';
    }
    lib[id] = sample(cv); lib[id].plain = 0;
  }
  function make(id) {
    if (lib[id]) return;
    var k = id.split(':')[0];
    if (k === id) return fromImg(id, src4(id));
    (k === 'bars' ? fromBars : k === 'feeds' ? fromFeeds : fromWord)(id);
  }
  // The hero name, drawn exactly where the real heading sits so dots and letters line up
  function fromName(el, range) {
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), r = range.getBoundingClientRect(), k = Math.min(4, 2400 / r.width);
    var cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
    cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
    c.font = cs.fontWeight + ' ' + fs * k + 'px "Barlow Condensed"'; c.fillStyle = cs.color; c.textBaseline = 'alphabetic';
    var ls = parseFloat(cs.letterSpacing) || 0, x = 0, y = c.measureText('J').fontBoundingBoxAscent;
    if ('letterSpacing' in c) { c.letterSpacing = ls * k + 'px'; c.fillText(range.toString(), 0, y); }
    else range.toString().split('').forEach(function (ch) { c.fillText(ch, x, y); x += c.measureText(ch).width + ls * k; });
    lib.name = sample(cv);
  }
  var ids = Array.from(new Set($('[data-sym]').map(function (e) { return e.dataset.sym; })));
  var ready = document.fonts.load('900 100px "Barlow Condensed"', 'WORK').catch(function () {}).then(function () {
    return Promise.all(ids.map(function (id) { return make(id); }));
  });

  /* ---------- two symbol slots, A and B, cross-fading ---------- */
  var S = { A: { id: null, w: 0, el: null }, B: { id: null, w: 0, el: null } };
  function load(slot, id, el) {
    var sy = lib[id], n = sy.p.length, t = at[slot].array, c = ac[slot].array; t.fill(0); c.fill(0);
    for (var i = 0; i < N; i++) {
      // spread n points evenly over N dots; leftovers stay part of the wave
      var j = Math.floor(i * n / N); if (i && j === Math.floor((i - 1) * n / N)) continue;
      var p = sy.p[j]; t[i * 3] = p[0]; t[i * 3 + 1] = p[1]; t[i * 3 + 2] = p[2]; c[i * 3] = p[3]; c[i * 3 + 1] = p[4]; c[i * 3 + 2] = p[5];
    }
    at[slot].needsUpdate = ac[slot].needsUpdate = true; S[slot].id = id; S[slot].el = el; S[slot].w = 0; S[slot].from = null; (slot === 'A' ? u.nA : u.nB).value = sy.plain; (slot === 'A' ? u.hA : u.hB).value = sy.tone;
  }

  /* ---------- scroll → which symbol, how formed ---------- */
  function find(r) { return $('.st-piece,.st-word', r).map(function (e) { return { el: e, slot: e.querySelector('.st-slot'), id: e.dataset.sym, top: e.classList.contains('rp-hero') }; }); }
  var pieces = find(), mainPieces = pieces, scoped = false, moved = -1e9, quiet = 1; // quiet: the wave sits back on role pages, where there is more to read
  // A role page takes the field over while it is open (pages.js), then hands it back with no argument.
  // The logo is already built from dots, so it glides to its new place instead of being rebuilt.
  window._dotsScope = function (r) {
    scoped = !!r; pieces = r ? find(r) : mainPieces; moved = performance.now();
    if (r) ready.then(function () { var todo = pieces.map(function (p) { return p.id; }); (function next() { var id = todo.shift(); if (!id) return; if (lib[id]) return next(); setTimeout(function () { make(id); next(); }, 260); })(); });
  };
  var resume = document.getElementById('resume'), rows = $('.st-row'), rSlot = resume && resume.querySelector('.st-slot'), fades = $('.st-rows > *');
  function want() {
    var best = null, vh = innerHeight;
    pieces.forEach(function (p) {
      var r = p.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      var inn = p.top ? 1 : clamp((vh * .8 - r.top) / (vh * .95)), out = clamp((r.bottom - vh * .3) / (vh * .62));
      var f = Math.min(inn, out); if (!best || f > best.f) best = { id: p.id, el: p.slot, f: f };
    });
    // the resume side (main page only; other pages that reuse the dots have no resume)
    if (resume && !scoped) {
      var rr = resume.getBoundingClientRect(), on = null;
      if (rr.top < vh * .7 && rr.bottom > vh * .3) {
        var line = vh * (phone() ? .62 : .5), bd = 1e9;
        rows.forEach(function (w) { var b = w.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - line); if (d < bd) { bd = d; on = w; } });
        if (window._resumePick && window._resumePick()) on = window._resumePick();
        var f = Math.min(clamp((vh * .7 - rr.top) / (vh * .4)), clamp((rr.bottom - vh * .55) / (vh * .3)));
        if (f > .02 && (!best || f > best.f)) best = { id: on.dataset.sym, el: rSlot, f: f }; else on = null;
      }
      rows.forEach(function (w) { w.classList.toggle('on', w === on); });
      if (window._resumeShow) window._resumeShow(on);
      // phone: the logo sits above the list, so lines fade out before they reach it
      if (phone()) fades.forEach(function (w) { w.style.opacity = clamp((w.getBoundingClientRect().top - vh * .36) / (vh * .09)) * (w.classList.contains('st-row') && w !== on ? .6 : 1); });
      else if (fades[0] && fades[0].style.opacity) fades.forEach(function (w) { w.style.opacity = ''; });
    }
    return best && lib[best.id] ? best : null;
  }
  function place(slot, uc, us, ud) {
    var o = S[slot]; if (!o.el || !o.el.isConnected) return; /* its page just closed: hold still while it fades */ var r = o.el.getBoundingClientRect(), sy = lib[o.id];
    var px = Math.min(r.width / sy.w, r.height / sy.h);
    uc.value.set((r.left + r.width / 2 - W / 2) * K, camera.position.y - (r.top + r.height / 2 - H / 2) * K, camera.position.z - DIST);
    us.value = px * K; ud.value = Math.max(1.5, sy.step * px * .84);
    if (!o.from) return;
    var q = clamp((performance.now() - o.from.t) / 850); if (q >= 1) { o.from = null; return; }
    q = 1 - Math.pow(1 - q, 4);
    uc.value.lerpVectors(o.from.c, uc.value, q); us.value = o.from.s + (us.value - o.from.s) * q; ud.value = o.from.d + (ud.value - o.from.d) * q;
  }

  /* ---------- opening: dots build JACK HICKS, the letters turn solid, the dots pour off into the wave ---------- */
  var T = { rise: 200, set: 1750, pour: 2450, end: 4350 }; // ms
  var intro = null;
  function show(step) { if (step === 'name') root.classList.add('intro-name'); else root.classList.remove('intro', 'intro-name'); }
  function beginIntro() {
    if (!root.classList.contains('intro')) return;
    var h = document.getElementById('landingName'), rg = document.createRange(); rg.selectNodeContents(h);
    if (scrollY > 10) { endIntro(); return; }
    fromName(h, rg); load('A', 'name', rg); S.A.w = 1; u.nh.value = lib.name.h;
    intro = { t: 0, fast: 1 }; u.ring.value = -600;
    // A wall clock backs up the frame loop: if frames stall (background tab, lost GPU), the page still shows.
    clearTimeout(window._introSafe); window._introSafe = setTimeout(function () { if (intro) endIntro(); else show('done'); }, T.end + 2500);
    ['wheel', 'touchmove', 'keydown', 'pointerdown', 'scroll'].forEach(function (e) { addEventListener(e, skip, { passive: true }); });
  }
  function skip() { if (!intro || intro.fast > 1) return; intro.fast = 3; intro.t = Math.max(intro.t, T.set + 350); show('done'); }
  function endIntro() {
    clearTimeout(window._introSafe); intro = null; S.A.id = S.A.el = null; S.A.w = 0; u.pour.value = u.calm.value = u.ringA.value = 0; u.ring.value = 1e5; show('done');
    ['wheel', 'touchmove', 'keydown', 'pointerdown', 'scroll'].forEach(function (e) { removeEventListener(e, skip); });
  }
  function stepIntro(ms) {
    var i = intro, t = i.t += ms * i.fast, p;
    S.A.w = 1; u.calm.value = 1;
    p = clamp((t - T.rise) / 1350); u.wA.value = 1 - Math.pow(1 - p, 1.7);
    if (t > T.set) show('name');
    if (t > T.pour) { show('done'); u.pour.value = (t - T.pour) / (T.end - T.pour); }
    p = clamp((t - T.pour - 430) / (T.end - T.pour - 430)); // ring starts when the first dots land
    u.ring.value = -600 + 6400 * (1 - Math.pow(1 - p, 2)); u.ringA.value = p > 0 ? 130 * (1 - p) : 0;
    if (t >= T.end) endIntro();
  }

  /* ---------- pointer ---------- */
  var ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), nd = new THREE.Vector2(), hit = new THREE.Vector3(), on = 0, pt = null;
  if (matchMedia('(hover:hover)').matches && !reduced) {
    addEventListener('mousemove', function (e) {
      pt = e; nd.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); ray.setFromCamera(nd, camera);
      if (ray.ray.intersectPlane(floor, hit)) { u.mouse.value.x += (hit.x - u.mouse.value.x) * .5; u.mouse.value.y += (hit.z - u.mouse.value.y) * .5; on = 1; }
    });
    document.addEventListener('mouseleave', function () { on = 0; pt = null; });
  }

  var last = 0, raf = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(50, now - last || 16) / 16.67; last = now;
    var ti = u.ink.value, tk = Math.min(1, .08 * dt);
    ti.x += (tone.to[0] - ti.x) * tk; ti.y += (tone.to[1] - ti.y) * tk; ti.z += (tone.to[2] - ti.z) * tk;
    var tb = u.bg.value; tb.x += (tone.bg[0] - tb.x) * tk; tb.y += (tone.bg[1] - tb.y) * tk; tb.z += (tone.bg[2] - tb.z) * tk;
    u.mono.value += (tone.mono - u.mono.value) * tk;
    u.flip.value += ((lum(tone.to) < lum(tone.bg) ? 1 : 0) - u.flip.value) * tk;
    var b = want(), k = reduced ? 1 : 1 - Math.pow(1 - .085, dt);
    if (b) {
      if (now - moved < 900 && !reduced) ['A', 'B'].forEach(function (n) { // same logo, new place
        if (S[n].id !== b.id || S[n].el === b.el || S[n].w < .3) return;
        S[n].from = n === 'A' ? { t: performance.now(), c: u.ctrA.value.clone(), s: u.sclA.value, d: u.dotA.value } : { t: performance.now(), c: u.ctrB.value.clone(), s: u.sclB.value, d: u.dotB.value };
        S[n].el = b.el;
      });
      var s = S.A.id === b.id && S.A.el === b.el ? 'A' : S.B.id === b.id && S.B.el === b.el ? 'B' : null;
      if (!s) { var c = !intro && S.A.w <= S.B.w ? 'A' : 'B'; if (S[c].w < .04 || reduced) { load(c, b.id, b.el); s = c; } }
      ['A', 'B'].forEach(function (n) { var g = n === s ? ease(b.f) : 0; S[n].w += (g - S[n].w) * (n === s ? k : Math.min(1, k * 1.35)); });
    } else { S.A.w += -S.A.w * k; S.B.w += -S.B.w * k; }
    place('A', u.ctrA, u.sclA, u.dotA); place('B', u.ctrB, u.sclB, u.dotB);
    u.wA.value = S.A.w; u.wB.value = S.B.w;
    if (intro) stepIntro(dt * 16.67);
    var m = intro ? S.B.w : Math.max(S.A.w, S.B.w); quiet += ((scoped ? .5 : 1) - quiet) * .08; u.dim.value = (1 - .3 * m) * quiet;
    var bt = window._beat; u.beat.value = bt && !reduced ? bt.swell * (.55 + .6 * bt.level) : 0; u.amp.value = 1 + (bt && !reduced ? .55 * bt.swell + .25 * bt.level : 0); // the wave swells with the song
    u.dpr.value = renderer.getPixelRatio(); u.hh.value = H / 2;
    if (!reduced) u.time.value += .1 * dt;
    u.mouse.value.z += (on - u.mouse.value.z) * .06;
    if (pt) u.push.value.set((pt.clientX - W / 2) * K, camera.position.y - (pt.clientY - H / 2) * K, 95); else u.push.value.z = 0;
    renderer.render(scene, camera);
  }
  function start() { if (raf === null) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = null; }
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  addEventListener('resize', size);
  document.fonts.load('900 100px "Barlow Condensed"', 'JACK HICKS').catch(function () {}).then(beginIntro);
  ready.then(function () { document.documentElement.dataset.dots = 'ready'; });
  start();

  // Songs recolor the site (script.js calls this): the wave takes the song's text color, logos keep theirs.
  function lum(c) { return .3 * c[0] + .59 * c[1] + .11 * c[2]; }
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  var tone = { to: rgb('#F0EDE8'), bg: rgb('#0D0D0F'), mono: 0 };
  window._setDotColor = function (hex) {
    var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    tone.to = rgb(hex || '#F0EDE8'); tone.bg = rgb(/^#\w{6}$/.test(bg) ? bg : '#0D0D0F'); tone.mono = hex ? 1 : 0;
  };
})();
