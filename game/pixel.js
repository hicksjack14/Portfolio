// ── Pixel toolkit ──────────────────────────────────────────────────────────
// All art is painted with canvas 2D onto textures at the fine 2× grid
// (1 texture px = 1 canvas px = 0.5 world px) and shown at scale 0.5, so
// gameplay space stays 480×270 while every sprite gets 4× the pixels.
// Also the one bitmap pixel font (5×7 glyphs) and the PixelText object that
// replaces Phaser's blurry canvas text. Browser global `PX`.

(function (root) {
  const ART = 2;   // texture px per world px

  /** Seeded random, so every painted world is the same every run. */
  const rng = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false;
    return [c, x];
  }
  function rect(ctx, col, x, y, w, h) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function disc(ctx, cx, cy, r, col) {
    ctx.fillStyle = col;
    for (let dy = -r; dy <= r; dy++) { const hw = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3); ctx.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1); }
  }
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  /** Mix two #rrggbb colours (t = 0 → a, 1 → b). */
  function mix(a, b, t) {
    const A = rgb(a), B = rgb(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  // 4×4 ordered dither: smooth-looking gradients with a hard pixel palette
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  /** Dithered vertical gradient through `stops` ([t, '#hex']…), with an optional sun/moon disc + halo. */
  function sky(ctx, w, h, stops, sun) {
    const img = ctx.createImageData(w, h), d = img.data;
    const S = stops.map(([t, c]) => [t, rgb(c)]);
    const core = sun && rgb(sun.core), glow = sun && rgb(sun.glow);
    for (let y = 0; y < h; y++) {
      const t = y / (h - 1); let i = 0;
      while (i < S.length - 2 && t > S[i + 1][0]) i++;
      const [t0, a] = S[i], [t1, b] = S[i + 1];
      const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
      for (let x = 0; x < w; x++) {
        const th = bayer(x, y);
        let c = u > th ? b : a;
        if (sun) {
          const dist = Math.hypot(x - sun.x, y - sun.y);
          if (dist < sun.r) c = core;
          else if (dist < sun.glowR) { const g = 1 - (dist - sun.r) / (sun.glowR - sun.r); if (g * g > th) c = glow; }
        }
        const k = (y * w + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  /** Dithered light pool: paints `col` over what's there, densest at the centre. */
  function glow(ctx, cx, cy, rx, ry, col, strength = 1) {
    ctx.fillStyle = col;
    const { width: W, height: H } = ctx.canvas;
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) {
        const dx = (x - cx) / rx, d2 = dx * dx + dy * dy;
        if (d2 >= 1) continue;
        const k = 1 - Math.sqrt(d2);
        if (k * k * strength > bayer(x, y)) ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /**
   * Scanline polygon fill, no anti-aliasing. `density` < 1 dithers it into a
   * wash over what's already there (light through a window, shadows).
   */
  function poly(ctx, pts, col, density = 1) {
    ctx.fillStyle = col;
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
        if (density >= 1) { if (b > a) ctx.fillRect(a, y, b - a, 1); continue; }
        for (let x = a; x < b; x++) if (density > bayer(x, y)) ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /** Dithered vertical fade of `col` over a band (alpha 0 at top → `to` at bottom). */
  function fade(ctx, x0, y0, w, h, col, from = 0, to = 1) {
    ctx.fillStyle = col;
    for (let y = 0; y < h; y++) {
      const a = from + (to - from) * (y / Math.max(1, h - 1));
      for (let x = 0; x < w; x++) if (a > bayer(x0 + x, y0 + y)) ctx.fillRect(x0 + x, y0 + y, 1, 1);
    }
  }

  /** Draw a sprite from strings: '.' is clear, any other char maps through `pal`. */
  function sprite(ctx, rows, pal, x, y, flip = false) {
    const w = rows[0].length;
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x + (flip ? w - 1 - c : c), y + r, 1, 1);
      }
    });
  }

  /** 1 px outline around everything opaque on the canvas (makes sprites read against busy skies). */
  function outline(canvas, col) {
    const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    const src = ctx.getImageData(0, 0, w, h).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
    ctx.fillStyle = col;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) ctx.fillRect(x, y, 1, 1);
    }
  }

  /** Paint a horizontally tileable strip: `paint(ctx, R)` runs at x offsets 0, -w and +w with the same seed. */
  function wrapPaint(ctx, w, seed, paint) {
    for (const off of [-w, 0, w]) { ctx.save(); ctx.translate(off, 0); paint(ctx, rng(seed)); ctx.restore(); }
  }

  /** Register (or replace) a canvas as a Phaser texture. */
  function addTex(scene, key, canvas) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, canvas);
    return key;
  }

  // ── 5×7 font ──────────────────────────────────────────────────────────────
  const g = (...r) => r.join('');
  const GLYPHS = {
    A: g('01110', '10001', '10001', '11111', '10001', '10001', '10001'), B: g('11110', '10001', '10001', '11110', '10001', '10001', '11110'),
    C: g('01110', '10001', '10000', '10000', '10000', '10001', '01110'), D: g('11110', '10001', '10001', '10001', '10001', '10001', '11110'),
    E: g('11111', '10000', '10000', '11110', '10000', '10000', '11111'), F: g('11111', '10000', '10000', '11110', '10000', '10000', '10000'),
    G: g('01110', '10001', '10000', '10111', '10001', '10001', '01111'), H: g('10001', '10001', '10001', '11111', '10001', '10001', '10001'),
    I: g('01110', '00100', '00100', '00100', '00100', '00100', '01110'), J: g('00111', '00010', '00010', '00010', '00010', '10010', '01100'),
    K: g('10001', '10010', '10100', '11000', '10100', '10010', '10001'), L: g('10000', '10000', '10000', '10000', '10000', '10000', '11111'),
    M: g('10001', '11011', '10101', '10101', '10001', '10001', '10001'), N: g('10001', '10001', '11001', '10101', '10011', '10001', '10001'),
    O: g('01110', '10001', '10001', '10001', '10001', '10001', '01110'), P: g('11110', '10001', '10001', '11110', '10000', '10000', '10000'),
    Q: g('01110', '10001', '10001', '10001', '10101', '10010', '01101'), R: g('11110', '10001', '10001', '11110', '10100', '10010', '10001'),
    S: g('01111', '10000', '10000', '01110', '00001', '00001', '11110'), T: g('11111', '00100', '00100', '00100', '00100', '00100', '00100'),
    U: g('10001', '10001', '10001', '10001', '10001', '10001', '01110'), V: g('10001', '10001', '10001', '10001', '10001', '01010', '00100'),
    W: g('10001', '10001', '10001', '10101', '10101', '10101', '01010'), X: g('10001', '10001', '01010', '00100', '01010', '10001', '10001'),
    Y: g('10001', '10001', '01010', '00100', '00100', '00100', '00100'), Z: g('11111', '00001', '00010', '00100', '01000', '10000', '11111'),
    0: g('01110', '10001', '10011', '10101', '11001', '10001', '01110'), 1: g('00100', '01100', '00100', '00100', '00100', '00100', '01110'),
    2: g('01110', '10001', '00001', '00010', '00100', '01000', '11111'), 3: g('11111', '00010', '00100', '00010', '00001', '10001', '01110'),
    4: g('00010', '00110', '01010', '10010', '11111', '00010', '00010'), 5: g('11111', '10000', '11110', '00001', '00001', '10001', '01110'),
    6: g('00110', '01000', '10000', '11110', '10001', '10001', '01110'), 7: g('11111', '00001', '00010', '00100', '01000', '01000', '01000'),
    8: g('01110', '10001', '10001', '01110', '10001', '10001', '01110'), 9: g('01110', '10001', '10001', '01111', '00001', '00010', '01100'),
    ' ': '0'.repeat(35),
    '.': g('00000', '00000', '00000', '00000', '00000', '01100', '01100'), ',': g('00000', '00000', '00000', '00000', '01100', '00100', '01000'),
    ':': g('00000', '01100', '01100', '00000', '01100', '01100', '00000'), '!': g('00100', '00100', '00100', '00100', '00100', '00000', '00100'),
    '?': g('01110', '10001', '00001', '00010', '00100', '00000', '00100'), '-': g('00000', '00000', '00000', '11111', '00000', '00000', '00000'),
    '/': g('00001', '00010', '00010', '00100', '01000', '01000', '10000'), "'": g('00100', '00100', '01000', '00000', '00000', '00000', '00000'),
    '+': g('00000', '00100', '00100', '11111', '00100', '00100', '00000'), '%': g('11000', '11001', '00010', '00100', '01000', '10011', '00011'),
    '(': g('00010', '00100', '01000', '01000', '01000', '00100', '00010'), ')': g('01000', '00100', '00010', '00010', '00010', '00100', '01000'),
    '&': g('01100', '10010', '10100', '01000', '10101', '10010', '01101'), '"': g('01010', '01010', '00000', '00000', '00000', '00000', '00000'),
    '=': g('00000', '00000', '11111', '00000', '11111', '00000', '00000'), '*': g('00000', '10101', '01110', '11111', '01110', '10101', '00000'),
    '[': g('01110', '01000', '01000', '01000', '01000', '01000', '01110'), ']': g('01110', '00010', '00010', '00010', '00010', '00010', '01110'),
    '<': g('00010', '00100', '01000', '10000', '01000', '00100', '00010'), '>': g('01000', '00100', '00010', '00001', '00010', '00100', '01000'),
    '←': g('00000', '00100', '01000', '11111', '01000', '00100', '00000'), '→': g('00000', '00100', '00010', '11111', '00010', '00100', '00000'),
    '↑': g('00100', '01110', '10101', '00100', '00100', '00100', '00100'), '↓': g('00100', '00100', '00100', '00100', '10101', '01110', '00100'),
    '▶': g('01000', '01100', '01110', '01111', '01110', '01100', '01000'), '◀': g('00010', '00110', '01110', '11110', '01110', '00110', '00010'),
    '◼': g('00000', '11111', '11111', '11111', '11111', '11111', '00000'), '★': g('00100', '00100', '11111', '01110', '01110', '11011', '00000'),
    '✦': g('00100', '00100', '01110', '11111', '01110', '00100', '00100'), '♥': g('00000', '01010', '11111', '11111', '01110', '00100', '00000'),
  };

  /** Glyph cells for a string (uppercase; unknown chars become spaces). Advance 6 per char (7 bold). */
  function cellsOf(str, bold) {
    const cells = []; let cx = 0;
    for (const ch of str.toUpperCase()) {
      const gl = GLYPHS[ch] || GLYPHS[' '];
      for (let i = 0; i < 35; i++) if (gl[i] === '1') { cells.push([cx + i % 5, (i / 5) | 0]); if (bold) cells.push([cx + i % 5 + 1, (i / 5) | 0]); }
      cx += bold ? 7 : 6;
    }
    return { cells, w: Math.max(0, cx - 1) };
  }

  /** Width in canvas px of one line drawn at `size`. */
  const lineWidth = (str, o) => cellsOf(str, o.bold).w * (o.size || 1);

  /** Outline width and shadow drop (canvas px) for a text style. */
  function metrics(o) {
    const ow = o.outline ? (o.ow ?? Math.max(1, (o.size || 1) >> 1)) : 0;
    return { ow, drop: o.shadow ? (o.sy ?? Math.max(1, ow) * 2) : 0 };
  }

  /**
   * Paint text into a 2D context at (x, y) = top-left of the glyph box.
   * o: size (px per font px), color, outline, ow (outline px), shadow, sy (shadow drop px), hi (top-edge highlight), bold
   */
  function drawText(ctx, str, x, y, o = {}) {
    const s = o.size || 1, { cells } = cellsOf(str, o.bold), { ow, drop } = metrics(o);
    const paint = (col, dx, dy, grow) => {
      ctx.fillStyle = col;
      for (const [cx, cy] of cells) ctx.fillRect(x + cx * s + dx - grow, y + cy * s + dy - grow, s + grow * 2, s + grow * 2);
    };
    if (o.shadow) paint(o.shadow, 0, drop, ow);
    if (o.outline) paint(o.outline, 0, 0, ow);
    paint(o.color || '#fff1d6', 0, 0, 0);
    if (o.hi) {
      const set = new Set(cells.map(([a, b]) => a + ',' + b));
      ctx.fillStyle = o.hi;
      for (const [cx, cy] of cells) if (!set.has(cx + ',' + (cy - 1))) ctx.fillRect(x + cx * s, y + cy * s, s, Math.max(1, Math.round(s / 3)));
    }
  }

  /** Greedy word wrap to `maxW` canvas px. */
  function wrap(str, maxW, o) {
    if (!maxW) return String(str).split('\n');
    const out = [];
    for (const para of String(str).split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (line && lineWidth(next, o) > maxW) { out.push(line); line = word; } else line = next;
      }
      out.push(line);
    }
    return out;
  }

  // ── PixelText: crisp bitmap text as a Phaser Image ─────────────────────────
  let textId = 0;
  const TEXT_DEFAULTS = { size: 2, color: '#fff1d6', outline: null, shadow: null, hi: null, bold: false, align: 'left', maxWidth: 0, lineGap: 3 };

  /**
   * Text drawn with the 5×7 font into its own canvas texture. Positions and
   * `maxWidth` are world px; `size` is canvas px per font px (2 → 7 world px tall).
   */
  class PixelText extends Phaser.GameObjects.Image {
    constructor(scene, x, y, str, style = {}) {
      super(scene, x, y, '__DEFAULT');
      this._key = null;
      this._style = { ...TEXT_DEFAULTS, ...style };
      this._str = null;
      this.setScale(1 / ART);
      this.setText(str);
      scene.add.existing(this);
    }

    /** Redraws only when the text actually changes. */
    setText(str) {
      str = String(str ?? '');
      if (str === this._str) return this;
      this._str = str;
      return this._redraw();
    }

    get text() { return this._str; }

    /** Merge style changes (colour, size…) and redraw once, optionally with new text too. */
    setStyle(patch, str = this._str) { Object.assign(this._style, patch); this._str = String(str ?? ''); return this._redraw(); }
    setColor(color) { return this._style.color === color ? this : this.setStyle({ color }); }

    _redraw() {
      const o = this._style, s = o.size, { ow, drop } = metrics(o);
      const lines = wrap(this._str, o.maxWidth * ART, o);
      const lineH = 7 * s, gap = o.lineGap * s;
      const widths = lines.map(l => lineWidth(l, o));
      const w = Math.max(1, ...widths) + ow * 2, h = lines.length * lineH + (lines.length - 1) * gap + ow * 2 + drop;
      const [c, ctx] = mk(w, h);
      lines.forEach((l, i) => {
        const lx = o.align === 'center' ? Math.round((w - ow * 2 - widths[i]) / 2) : o.align === 'right' ? w - ow * 2 - widths[i] : 0;
        drawText(ctx, l, ow + lx, ow + i * (lineH + gap), o);
      });
      // A fresh texture per change (resizing a CanvasTexture in place doesn't re-upload in Phaser 3.60)
      const old = this._key;
      this._key = `__ptext${textId++}`;
      this.scene.textures.addCanvas(this._key, c);
      this.setTexture(this._key);
      if (old) this.scene.textures.remove(old);
      return this;
    }

    preDestroy() {
      if (this._key && this.scene?.textures.exists(this._key)) this.scene.textures.remove(this._key);
    }
  }

  /** Add PixelText to a scene. `origin` defaults to centred. */
  function text(scene, x, y, str, style = {}, ox = 0.5, oy = 0.5) {
    return new PixelText(scene, x, y, str, style).setOrigin(ox, oy);
  }

  root.PX = { ART, rng, mk, rect, disc, rgb, mix, bayer, sky, glow, fade, poly, sprite, outline, wrapPaint, addTex, drawText, lineWidth, text };
})(window);
