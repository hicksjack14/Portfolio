// ── Song worlds: Golden Hour HD pixel parallax ─────────────────────────────
// Each world is five-plus painted layers at the fine 2× grid (960×540 px):
// sky (fixed), clouds, far skyline, mid layer, the play layer Jack runs on
// (moves 1:1 with the world) and a dark foreground in front of him.
// Layers are horizontally tileable, painted once per world and cached.
// Browser global `WORLDS`.

(function (root) {
  const { mk, rect, disc, sky, glow, fade, poly, wrapPaint, addTex, drawText, rng } = PX;
  const W = 960, H = 540, GY = 460;   // canvas px; GY = ground line (world 230)

  // ── Shared painters ─────────────────────────────────────────────────────
  /** Heaped cloud bank: dark lobes over a strip lit from below by the sun. `pal` = [lit edge, mid, body, top]. */
  function cloud(ctx, x, y, w, R, pal) {
    const h = Math.max(14, Math.round(w / 9)), base = y + h;
    for (let d = 0; d < 5; d++) { const inset = d * 6 + R() * 5; rect(ctx, d < 2 ? pal[0] : d < 4 ? pal[1] : pal[2], x + inset, base - d - 1, w - inset * 2, 1); }
    const n = 3 + (R() * 4 | 0);
    for (let i = 0; i < n; i++) {
      const lw = w * (0.18 + R() * 0.26), lx = x + R() * (w - lw), lh = h * (0.5 + R() * 0.6);
      for (let d = 2; d < lh; d++) {
        const rw = lw * Math.sqrt(1 - Math.pow(d / lh, 2));
        rect(ctx, d > lh - 3 ? pal[3] : d < 4 ? pal[1] : pal[2], lx + (lw - rw) / 2, base - d - 1, rw, 1);
      }
    }
    for (let i = 0; i < w / 10; i++) rect(ctx, pal[0], x + 8 + R() * (w - 16), base - 1 - (R() * 2 | 0), 4 + (R() * 6 | 0), 1);
  }

  /** Long flat streak (prairie stratus, wisps). */
  function streak(ctx, x, y, w, R, lit, body) {
    for (let r = 0; r < 4; r++) { const inset = r * 10 + R() * 12; rect(ctx, r === 3 ? lit : body, x + inset, y + r, w - inset * 2, 1); }
  }

  /** Windows grid inside a façade. */
  function windows(ctx, R, x, top, w, bottom, o) {
    for (let wy = top + o.padT; wy < bottom - o.padB; wy += o.dy) for (let wx = x + o.padX; wx < x + w - o.padX - o.ww + 1; wx += o.dx) {
      const lit = R() < o.p;
      rect(ctx, lit ? (R() < 0.75 ? o.lit : o.lit2) : o.dark, wx, wy, o.ww, o.wh);
      if (lit && o.sill) rect(ctx, o.sill, wx, wy + o.wh, o.ww, 1);
    }
  }

  function stars(ctx, R, n, w, h, cols) {
    for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; const x = R() * w | 0, y = R() * h | 0; rect(ctx, c, x, y, 1, 1); if (R() < 0.12) { rect(ctx, c, x - 1, y, 3, 1); rect(ctx, c, x, y - 1, 1, 3); } }
  }

  /** Light pool on the ground + glow round a lamp head. */
  function lampLight(ctx, x, headY, col, ground = GY) {
    glow(ctx, x, headY, 26, 22, col, 0.55);
    glow(ctx, x, ground + 8, 54, 10, col, 0.6);
  }

  /** Horizontally tileable layer canvas. */
  function layer(seed, paint) {
    const [c, x] = mk(W, H);
    wrapPaint(x, W, seed, paint);
    return c;
  }

  /** Static (non-tiling) canvas. */
  function still(paint) { const [c, x] = mk(W, H); paint(x); return c; }

  // ── LONDON ROOFTOPS AT DUSK (Bakar, Alive) ──────────────────────────────
  const london = {
    name: 'LONDON ROOFTOPS, DUSK',
    sky: () => still(x => sky(x, W, GY, [[0, '#24183f'], [.2, '#4a2257'], [.42, '#93345a'], [.58, '#d4513f'], [.7, '#f08a4b'], [.8, '#ffc46e'], [1, '#ffd98f']],
      { x: 690, y: 300, r: 38, glowR: 110, core: '#fff0c2', glow: '#ffd27a' })),
    clouds: () => layer(7, (x, R) => {
      [[40, 40, 340], [500, 18, 420], [240, 150, 260], [720, 120, 300], [0, 228, 200], [560, 214, 260]].forEach(([cx, cy, w]) =>
        cloud(x, cx, cy, w, R, ['#ffc27a', '#e2774a', '#b4505a', '#5d2a58']));
    }),
    far: () => layer(3, (x, R) => {
      const col = '#8a3e60', rim = '#c8606a';
      let fx = 0;
      while (fx < W) { const bw = 18 + R() * 50 | 0, top = 328 + R() * 56 | 0; rect(x, col, fx, top, bw, GY - top); rect(x, rim, fx, top, bw, 1); fx += bw; }
      // The Shard
      for (let r = 0; r < 230; r++) { const hw = Math.round(30 * (r / 230)) + 1; rect(x, col, 790 - hw, 170 + r, hw * 2, 1); rect(x, '#e0807a', 790 + hw - 1, 170 + r, 1, 1); }
      rect(x, '#fff0c2', 789, 166, 2, 6);
      // BT Tower
      rect(x, '#7c3658', 180, 230, 22, 170); rect(x, '#7c3658', 172, 222, 38, 14); rect(x, '#7c3658', 176, 252, 30, 8);
      rect(x, '#7c3658', 189, 192, 4, 30); rect(x, '#ff4b4b', 189, 188, 4, 4); rect(x, rim, 201, 230, 1, 170);
      // St Paul's dome
      disc(x, 420, 318, 34, col); rect(x, col, 386, 318, 68, 82); rect(x, col, 416, 270, 8, 20); disc(x, 420, 268, 5, col);
      rect(x, rim, 404, 286, 10, 1); rect(x, rim, 432, 290, 12, 1);
      // London Eye
      for (let a = 0; a < 360; a += 2) { const r = a * Math.PI / 180; rect(x, '#7c3658', 600 + Math.cos(r) * 62, 300 + Math.sin(r) * 62, 2, 2); }
      for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; for (let k = 0; k < 60; k += 2) rect(x, '#7c3658', 600 + Math.cos(r) * k, 300 + Math.sin(r) * k, 1, 1); rect(x, '#ffc27a', 600 + Math.cos(r) * 62, 300 + Math.sin(r) * 62, 3, 3); }
      poly(x, [[598, 300], [602, 300], [630, 400], [622, 400]], '#7c3658'); poly(x, [[598, 300], [602, 300], [578, 400], [570, 400]], '#7c3658');
      // Haze glow on the horizon
      fade(x, 0, 380, W, 30, '#d4513f', 0, 0.35);
    }),
    mid: () => layer(21, (x, R) => {
      const col = '#3a1d3a', roof = '#2e1830', rim = '#c86a68';
      let mx = -10;
      while (mx < W) {
        const bw = 60 + (R() * 90 | 0), top = 318 + (R() * 70 | 0);
        rect(x, col, mx, top, bw, GY - top); rect(x, rim, mx, top, bw, 1);
        if (R() < 0.6) {   // pitched slate roof
          const ph = 14 + R() * 18 | 0;
          poly(x, [[mx, top], [mx + bw, top], [mx + bw - ph, top - ph], [mx + ph, top - ph]], roof);
          rect(x, rim, mx + ph, top - ph, bw - ph * 2, 1);
        }
        for (let k = 0; k < (R() < 0.8 ? 1 + (R() * 2 | 0) : 0); k++) {   // chimney stacks with pots
          const cx = mx + 8 + (R() * (bw - 30) | 0), ch = 16 + (R() * 12 | 0);
          rect(x, col, cx, top - ch - 6, 18, ch + 6); rect(x, rim, cx, top - ch - 6, 18, 1); rect(x, rim, cx + 17, top - ch - 6, 1, ch + 6);
          for (let p = 0; p < 3; p++) { rect(x, '#5a2a3a', cx + 2 + p * 5, top - ch - 13, 3, 7); rect(x, rim, cx + 2 + p * 5, top - ch - 13, 3, 1); }
        }
        if (R() < 0.4) { const ax = mx + 10 + R() * (bw - 20); rect(x, '#24131f', ax, top - 36, 1, 36); rect(x, '#24131f', ax - 8, top - 30, 16, 1); rect(x, '#24131f', ax - 5, top - 24, 10, 1); }
        windows(x, R, mx, top, bw, GY, { padT: 10, padB: 6, padX: 6, dx: 14, dy: 18, ww: 6, wh: 9, p: 0.28, lit: '#ffc46b', lit2: '#ff9a5a', dark: '#2e1630', sill: '#5a2a3a' });
        mx += bw + (R() * 6 | 0);
      }
    }),
    play: () => layer(5, (x, R) => {
      // Parapet wall with coping stones, then the roof Jack runs on
      rect(x, '#4b2740', 0, 424, W, 36); rect(x, '#d07068', 0, 424, W, 2); rect(x, '#6b3550', 0, 426, W, 3);
      for (let by = 432; by < GY; by += 7) for (let bx = (by / 7 % 2) * 12; bx < W; bx += 24) rect(x, '#3f2036', bx, by, 23, 1), rect(x, '#3f2036', bx, by, 1, 7);
      // String lights between posts
      [60, 540].forEach(px => { rect(x, '#24131f', px, 364, 4, 96); rect(x, '#d07068', px + 3, 364, 1, 96); });
      for (const [a, b] of [[62, 542], [542, 1022]]) for (let t = 0; t <= b - a; t++) {
        const sag = Math.round(Math.sin(t / (b - a) * Math.PI) * 26), lx = a + t, ly = 368 + sag;
        rect(x, '#24131f', lx, ly, 1, 1);
        if (t % 28 === 14) { glow(x, lx + 1, ly + 4, 9, 8, '#ffb55e', 0.6); rect(x, '#ffb55e', lx - 2, ly + 1, 6, 5); rect(x, '#fff0c0', lx, ly + 2, 2, 3); }
      }
      rect(x, '#2a1828', 0, GY, W, H - GY); rect(x, '#e08a68', 0, GY, W, 1); rect(x, '#5a3048', 0, GY + 1, W, 2);
      for (let sx = 40; sx < W; sx += 88) rect(x, '#36203a', sx, GY + 4, 2, H - GY);
      for (let i = 0; i < 40; i++) rect(x, R() < 0.5 ? '#341e34' : '#22121f', R() * W, GY + 8 + R() * 70, 10 + R() * 30, 1);
      fade(x, 0, GY + 3, W, 30, '#7a3d4a', 0.5, 0);   // sunset sheen on the roof
    }),
    front: () => layer(9, (x, R) => {
      for (const bx of [20, 430, 760]) bush(x, bx, 482, 130 + R() * 70, 58, '#110811', R, '#3a1830');
      rect(x, '#110811', 0, 528, W, 12);
      for (let i = 0; i < 18; i++) rect(x, '#2a1228', 40 + R() * 860, 490 + R() * 30, 2, 1);
    }),
  };

  /** Leafy foreground clump: overlapping round lobes, warm rim on the top edge. */
  function bush(ctx, x, y, w, h, col, R, rim = null) {
    const lobes = [];
    for (let i = 0; i < w / 9; i++) lobes.push([x + 6 + R() * (w - 12), y + h * (0.25 + R() * 0.6), 6 + R() * 12]);
    lobes.sort((a, b) => a[1] - b[1]);
    for (const [cx, cy, r] of lobes) { disc(ctx, Math.round(cx), Math.round(cy), Math.round(r), col); if (rim) for (let k = 0; k < r; k += 2) rect(ctx, rim, cx - r / 2 + k, cy - r + (k % 3), 1, 1); }
    rect(ctx, col, x, y + h * 0.6, w, h * 0.4 + 2);
  }

  // ── PARIS AFTER DARK (Daft Punk, Lose Yourself to Dance) ────────────────
  const paris = {
    name: 'PARIS, AFTER DARK',
    sky: () => still(x => {
      sky(x, W, GY, [[0, '#0b0b26'], [.4, '#1a1a4a'], [.72, '#3a2a7a'], [.9, '#6a3a9a'], [1, '#a05ab8']], { x: 160, y: 86, r: 16, glowR: 60, core: '#f3e9ff', glow: '#3a3a8a' });
      stars(x, rng(12), 140, W, 300, ['#d8d0ff', '#9a90d0', '#fff1d6']);
    }),
    clouds: () => layer(17, (x, R) => {
      for (let i = 0; i < 9; i++) streak(x, R() * W, 60 + R() * 200, 120 + R() * 220, R, '#6a58b0', '#2a2460');
    }),
    far: () => layer(31, (x, R) => {
      const col = '#1e1a48', rim = '#5a4aa0';
      // Montmartre hill + Sacré-Cœur domes
      poly(x, [[0, 400], [80, 352], [220, 340], [330, 400]], col);
      [[150, 312, 16], [126, 326, 9], [176, 326, 9]].forEach(([cx, cy, r]) => { disc(x, cx, cy, r, '#2a2460'); rect(x, '#2a2460', cx - r, cy, r * 2 + 1, 24); rect(x, '#9a8ad0', cx - 1, cy - r - 8, 2, 8); });
      let fx = 0;
      while (fx < W) { const bw = 30 + R() * 50 | 0, top = 372 + R() * 26 | 0; rect(x, col, fx, top, bw, GY - top); rect(x, rim, fx, top, bw, 1); rect(x, '#24205a', fx + 3, top - 5, bw - 6, 5); fx += bw; }
      // Eiffel Tower: four legs, two platforms, spire; sparkle lights painted in
      const tx = 620, base = 404, th = 330;
      for (let r = 0; r < th; r++) {
        const y = base - r, t = r / th;
        const hw = Math.round(66 * Math.pow(1 - t, 2.4)) + 2;
        if (t < 0.18) { const inner = Math.round(hw * (1 - t / 0.18) * 0.7); rect(x, '#151238', tx - hw, y, hw - inner, 1); rect(x, '#151238', tx + inner, y, hw - inner, 1); }
        else rect(x, '#151238', tx - hw, y, hw * 2, 1);
        if (r % 9 === 0 && t > 0.18) rect(x, '#2a2460', tx - hw + 1, y, hw * 2 - 2, 1);
      }
      rect(x, '#151238', tx - 30, base - 62, 60, 5); rect(x, '#151238', tx - 16, base - 150, 32, 4); rect(x, '#151238', tx - 1, base - th - 22, 2, 22);
      rect(x, '#ffd76b', tx - 30, base - 62, 60, 1); rect(x, '#ffd76b', tx - 16, base - 150, 32, 1);
      for (let i = 0; i < 70; i++) { const r = R() * th * 0.95, hw = Math.round(66 * Math.pow(1 - r / th, 2.4)); rect(x, R() < 0.5 ? '#ffd76b' : '#ffe9b8', tx - hw + R() * hw * 2, base - r, 1, 1); }
      rect(x, '#fff0c0', tx - 1, base - th - 24, 2, 3);
      fade(x, 0, 388, W, 22, '#5a3aa0', 0, 0.4);
    }),
    mid: () => layer(41, (x, R) => {
      // Haussmann blocks: mansard zinc roofs, chimney rows, tall lit windows, iron balconies
      const stone = '#1a1638', zinc = '#2a2a5a', rim = '#7a6ad8';
      let mx = 0;
      while (mx < W) {
        const bw = 120 + (R() * 70 | 0), top = 300 + (R() * 40 | 0);
        rect(x, stone, mx, top, bw, GY - top);
        poly(x, [[mx - 2, top], [mx + bw + 2, top], [mx + bw - 10, top - 26], [mx + 10, top - 26]], zinc);
        rect(x, rim, mx + 10, top - 26, bw - 20, 1); rect(x, '#3a3a7a', mx - 2, top, bw + 4, 2);
        for (let dx = mx + 18; dx < mx + bw - 24; dx += 26) { rect(x, '#3a3a7a', dx, top - 20, 10, 12); rect(x, R() < 0.5 ? '#ffd76b' : '#3a2a5a', dx + 3, top - 16, 4, 6); }
        for (let cx = mx + 12; cx < mx + bw - 12; cx += 30) { rect(x, stone, cx, top - 38, 12, 14); for (let p = 0; p < 3; p++) rect(x, '#3a2a5a', cx + 1 + p * 4, top - 42, 2, 4); }
        for (let fy = top + 10; fy < GY - 40; fy += 34) {
          for (let wx = mx + 10; wx < mx + bw - 16; wx += 22) {
            const lit = R() < 0.42;
            rect(x, lit ? '#ffd76b' : '#2a2050', wx, fy, 10, 20); if (lit) { rect(x, '#ffefb0', wx + 2, fy + 2, 3, 6); glow(x, wx + 5, fy + 10, 10, 12, '#5a4a20', 0.3); }
            rect(x, '#08061a', wx - 2, fy + 18, 14, 2); for (let b = 0; b < 14; b += 3) rect(x, '#08061a', wx - 2 + b, fy + 14, 1, 4);
          }
        }
        // Ground floor: café awning + shopfront
        rect(x, '#100c28', mx, GY - 40, bw, 40);
        if (R() < 0.7) { const aw = bw - 16; for (let s = 0; s < aw; s += 8) rect(x, s % 16 ? '#b8304a' : '#e8d8c0', mx + 8 + s, GY - 44, 8, 10); rect(x, '#08061a', mx + 8, GY - 34, aw, 2); glow(x, mx + bw / 2, GY - 18, bw / 2, 16, '#ffd76b', 0.5); rect(x, '#ffd76b', mx + 14, GY - 30, bw - 28, 22); rect(x, '#2a1a30', mx + 14, GY - 20, bw - 28, 1); }
        mx += bw + 2;
      }
      drawText(x, 'DISCO', 300, 268, { size: 2, color: '#ff6fd0', outline: '#3a0a3a' });
    }),
    play: () => layer(8, (x, R) => {
      rect(x, '#24203a', 0, GY - 8, W, 8); rect(x, '#8a7ad8', 0, GY - 8, W, 1);
      rect(x, '#1c1830', 0, GY, W, H - GY); rect(x, '#5a4aa0', 0, GY, W, 1);
      for (let y = GY + 4; y < H; y += 6) for (let cx = (y / 6 % 2) * 6; cx < W; cx += 12) rect(x, '#151226', cx, y, 11, 1), rect(x, '#151226', cx, y, 1, 6);
      // Ornate Paris lamps with warm pools
      for (const lx of [120, 600]) {
        lampLight(x, lx, GY - 106, '#ffd76b');
        rect(x, '#0e0c1e', lx - 2, GY - 100, 4, 100); rect(x, '#0e0c1e', lx - 6, GY - 8, 12, 8); rect(x, '#0e0c1e', lx - 12, GY - 100, 24, 3);
        for (const ox of [-12, 10]) { rect(x, '#0e0c1e', lx + ox - 1, GY - 114, 6, 14); rect(x, '#ffe9a0', lx + ox, GY - 112, 4, 9); }
      }
      // Morris column
      rect(x, '#2a5a3a', 340, GY - 70, 26, 70); rect(x, '#e8d8c0', 342, GY - 60, 22, 40); rect(x, '#b8304a', 344, GY - 54, 18, 8);
      disc(x, 353, GY - 72, 13, '#1e4a2e'); rect(x, '#9ad0a0', 365, GY - 70, 1, 70);
    }),
    front: () => layer(13, (x, R) => {
      // Wrought-iron railing runs + café chair silhouettes
      for (const [a, b] of [[0, 260], [520, 760]]) { rect(x, '#07061a', a, 500, b - a, 3); rect(x, '#07061a', a, 530, b - a, 10); for (let px = a; px < b; px += 12) { rect(x, '#07061a', px, 500, 2, 34); disc(x, px + 1, 498, 2, '#07061a'); } }
      for (const cx of [360, 860]) { rect(x, '#07061a', cx, 496, 4, 44); rect(x, '#07061a', cx, 516, 26, 4); rect(x, '#07061a', cx + 22, 516, 4, 24); }
    }),
  };

  // ── KANSAS PHONE LINES, GOLDEN HOUR (Glen Campbell, Wichita Lineman) ────
  const POLE_GAP = 240;
  const kansas = {
    name: 'KANSAS PHONE LINES, GOLDEN HOUR',
    sky: () => still(x => sky(x, W, GY, [[0, '#5f8ab0'], [.3, '#9ab0c0'], [.52, '#e9c98f'], [.74, '#f3a65b'], [.88, '#ffc47a'], [1, '#ffd7a0']],
      { x: 620, y: 404, r: 46, glowR: 150, core: '#fff4d6', glow: '#ffd08a' })),
    clouds: () => layer(19, (x, R) => {
      for (let i = 0; i < 10; i++) streak(x, R() * W, 50 + R() * 220, 160 + R() * 280, R, '#ffd08a', i % 2 ? '#c99a8a' : '#a88a9a');
    }),
    far: () => layer(23, (x, R) => {
      const col = '#a87a68', rim = '#ffd08a';
      for (let px = 0; px < W; px++) { const h = 8 + Math.sin(px / 90) * 5 + Math.sin(px / 23) * 2; rect(x, col, px, 410 - h, 1, h + 50); }
      rect(x, rim, 0, 400, W, 1);
      // Grain elevator + silos
      rect(x, '#9a6a5a', 250, 300, 40, 110); rect(x, '#9a6a5a', 262, 280, 16, 22); rect(x, rim, 289, 300, 1, 110);
      for (let s = 0; s < 4; s++) { rect(x, '#946456', 292 + s * 18, 330, 16, 80); disc(x, 300 + s * 18, 330, 8, '#946456'); rect(x, rim, 307 + s * 18, 326, 1, 84); }
      // Windpump
      rect(x, '#8a5a4a', 780, 340, 2, 70); poly(x, [[774, 410], [781, 344], [788, 410]], '#8a5a4a');
      for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; for (let k = 0; k < 14; k++) rect(x, '#8a5a4a', 781 + Math.cos(r) * k, 340 + Math.sin(r) * k, 1, 1); }
      fade(x, 0, 396, W, 20, '#ffd08a', 0.45, 0);
    }),
    mid: () => layer(29, (x, R) => {
      // Wheat field band
      rect(x, '#c8904a', 0, 412, W, GY - 412);
      for (let i = 0; i < 2400; i++) { const fy = 412 + R() * 48; rect(x, R() < 0.5 ? '#e0b060' : '#a8743a', R() * W, fy, 1, 2 + (fy - 412) / 12); }
      fade(x, 0, 412, W, 12, '#ffd9a0', 0.6, 0);
      // Phone poles + sagging wires, spaced so the strip tiles
      for (let px = 60; px < W + POLE_GAP; px += POLE_GAP) {
        rect(x, '#3a2a1e', px, 250, 5, 180); rect(x, '#ffd08a', px + 4, 250, 1, 180);
        rect(x, '#3a2a1e', px - 24, 262, 54, 4); rect(x, '#3a2a1e', px - 16, 282, 38, 3);
        for (const ix of [-22, -10, 14, 26]) rect(x, '#9ad0e0', px + ix, 258, 2, 4);
        for (const [wy, sag] of [[260, 30], [260, 34], [280, 26]]) for (let t = 0; t < POLE_GAP; t++) {
          rect(x, '#2a1e18', px + t, wy + Math.round(Math.sin(t / POLE_GAP * Math.PI) * sag) + (sag === 34 ? 2 : 0), 1, 1);
        }
      }
      // Birds on a wire
      for (const bx of [170, 182, 196]) { const by = 260 + Math.round(Math.sin((bx - 60) / POLE_GAP * Math.PI) * 30); rect(x, '#2a1e18', bx, by - 4, 4, 4); rect(x, '#2a1e18', bx + 3, by - 5, 2, 2); }
    }),
    play: () => layer(11, (x, R) => {
      rect(x, '#8a6a4a', 0, GY, W, H - GY); rect(x, '#d8a868', 0, GY, W, 1); rect(x, '#a07a52', 0, GY + 1, W, 3);
      for (let i = 0; i < 900; i++) rect(x, ['#6a5038', '#a88a62', '#7a5e42'][i % 3], R() * W, GY + 5 + R() * 75, 2, 1);
      rect(x, '#6a5038', 0, GY + 22, W, 3); rect(x, '#6a5038', 0, GY + 52, W, 3);   // tyre ruts
      // Grass verge behind the road
      for (let gx = 0; gx < W; gx += 2) { const gh = 2 + (R() * 6 | 0); rect(x, R() < 0.5 ? '#b8903a' : '#8a7030', gx, GY - gh, 1, gh); }
      fade(x, 0, GY + 2, W, 26, '#ffd08a', 0.35, 0);
    }),
    front: () => layer(15, (x, R) => {
      for (const [a, b] of [[0, 220], [480, 700]]) for (let sx = a; sx < b; sx += 2) {
        const h = 18 + (R() * 34 | 0); rect(x, '#3a2a1a', sx, H - h, 1, h);
        if (R() < 0.3) { rect(x, '#3a2a1a', sx - 1, H - h - 5, 3, 6); rect(x, '#ffd08a', sx, H - h - 5, 1, 2); }
      }
      for (const fx of [300, 860]) { rect(x, '#2a1e14', fx, 482, 6, 58); rect(x, '#ffd08a', fx + 5, 482, 1, 58); }
      for (let t = 0; t < 560; t++) rect(x, '#2a1e14', 303 + t, 496 + Math.round(Math.sin(t / 560 * Math.PI) * 6), 1, 1);
    }),
  };

  // ── BROOKLYN IN PINK RAIN (Soul for Real, Candy Rain) ───────────────────
  const brooklyn = {
    name: 'BROOKLYN, PINK RAIN',
    sky: () => still(x => sky(x, W, GY, [[0, '#6a3460'], [.28, '#a45890'], [.55, '#e888b0'], [.8, '#f8c3cf'], [1, '#fde2e2']],
      { x: 500, y: 330, r: 22, glowR: 120, core: '#fff3f3', glow: '#ffd0de' })),
    clouds: () => layer(43, (x, R) => {
      [[0, 30, 420], [380, 10, 460], [700, 70, 360], [180, 140, 300], [560, 170, 340]].forEach(([cx, cy, w]) => cloud(x, cx, cy, w, R, ['#ffd0de', '#d07aa0', '#8a4a7a', '#6a3460']));
    }),
    far: () => layer(47, (x, R) => {
      const col = '#9a5a86', rim = '#f0a8c8';
      // Manhattan across the river: Empire State, Chrysler, One WTC
      let fx = 0;
      while (fx < W) { const bw = 14 + R() * 30 | 0, top = 300 + R() * 70 | 0; rect(x, col, fx, top, bw, 380 - top); rect(x, rim, fx, top, bw, 1); fx += bw; }
      rect(x, col, 200, 200, 30, 180); rect(x, col, 206, 180, 18, 20); rect(x, col, 211, 160, 8, 20); rect(x, col, 214, 130, 2, 30); rect(x, rim, 229, 200, 1, 180);
      for (let r = 0; r < 60; r++) { const hw = Math.round(12 * (1 - r / 60)) + 1; rect(x, col, 440 - hw, 230 - r, hw * 2, 1); if (r % 8 === 0) rect(x, rim, 440 - hw, 230 - r, hw * 2, 1); }
      rect(x, col, 428, 230, 24, 150); rect(x, col, 439, 150, 2, 22);
      poly(x, [[700, 380], [740, 380], [736, 190], [704, 190]], col); rect(x, col, 719, 150, 2, 40); rect(x, rim, 735, 190, 1, 190);
      for (let i = 0; i < 160; i++) rect(x, '#ffe9a8', R() * W, 220 + R() * 150, 1, 1);
      // East River with pink light on it
      rect(x, '#b8689a', 0, 380, W, 32);
      for (let i = 0; i < 260; i++) rect(x, R() < 0.5 ? '#f0a8c8' : '#9a5080', R() * W, 382 + R() * 28, 4 + R() * 12, 1);
      // Brooklyn Bridge: gothic towers + cables
      for (const bx of [80, 560]) {
        rect(x, '#7a3a63', bx, 250, 44, 150); rect(x, '#b8689a', bx + 8, 270, 10, 46); rect(x, '#b8689a', bx + 26, 270, 10, 46);
        disc(x, bx + 13, 270, 5, '#b8689a'); disc(x, bx + 31, 270, 5, '#b8689a'); rect(x, '#e891b6', bx + 43, 250, 1, 150);
      }
      rect(x, '#7a3a63', 0, 396, W, 6);
      for (let t = 0; t < W; t++) {
        const seg = ((t - 102 + W) % 480) / 480;
        const y = 254 + Math.round(Math.sin(seg * Math.PI) * 120);
        rect(x, '#7a3a63', t, y, 1, 1);
        if (t % 8 === 0) rect(x, '#8a4a73', t, y, 1, 396 - y);
      }
    }),
    mid: () => layer(53, (x, R) => {
      // Brownstones: cornices, bay windows, stoops, fire escapes, water towers
      const brick = '#5a2a4a', rim = '#f0a0c8';
      let mx = 0;
      while (mx < W) {
        const bw = 92 + (R() * 40 | 0), top = 290 + (R() * 50 | 0);
        rect(x, brick, mx, top, bw, GY - top); rect(x, '#7a3a63', mx - 2, top - 6, bw + 4, 6); rect(x, rim, mx - 2, top - 6, bw + 4, 1);
        for (let d = mx; d < mx + bw; d += 8) rect(x, '#4a2040', d, top, 4, 3);
        windows(x, R, mx, top, bw, GY - 52, { padT: 12, padB: 0, padX: 10, dx: 24, dy: 32, ww: 12, wh: 18, p: 0.4, lit: '#ffe9a8', lit2: '#ffb8a0', dark: '#3a1a34', sill: '#9a5a7a' });
        if (R() < 0.6) {   // fire escape zigzag
          const fx = mx + 8;
          for (let fy = top + 34; fy < GY - 50; fy += 32) { rect(x, '#1e0c1a', fx, fy, 40, 2); for (let b = 0; b < 40; b += 4) rect(x, '#1e0c1a', fx + b, fy - 8, 1, 8); for (let k = 0; k < 30; k++) rect(x, '#1e0c1a', fx + 4 + k, fy + 2 + k, 1, 1); }
        }
        if (R() < 0.45) { const wx = mx + bw - 34; rect(x, '#3a1a2a', wx, top - 34, 22, 26); poly(x, [[wx - 2, top - 34], [wx + 24, top - 34], [wx + 11, top - 46]], '#3a1a2a'); for (let k = 0; k < 4; k++) rect(x, '#2a1020', wx + 2 + k * 6, top - 8, 2, 8); rect(x, rim, wx + 21, top - 34, 1, 26); }
        // Stoop + door
        rect(x, '#3a1a2a', mx + bw / 2 - 10, GY - 50, 20, 34); rect(x, '#ffd0a0', mx + bw / 2 - 8, GY - 48, 16, 4);
        for (let s = 0; s < 4; s++) rect(x, '#6a3a5a', mx + bw / 2 - 18 - s * 4, GY - 16 + s * 4, 36 + s * 8, 4);
        glow(x, mx + bw / 2, GY - 44, 16, 10, '#ffd0a0', 0.4);
        mx += bw + 3;
      }
    }),
    play: () => layer(59, (x, R) => {
      rect(x, '#8a5a7a', 0, GY - 6, W, 6); rect(x, '#f0a8c8', 0, GY - 6, W, 1);
      rect(x, '#4a2a44', 0, GY, W, H - GY); rect(x, '#c07aa0', 0, GY, W, 1);
      for (let sx = 0; sx < W; sx += 64) rect(x, '#3a1e36', sx, GY, 1, H - GY);
      // Wet pavement: long pink reflections of the lit windows above
      for (let i = 0; i < 70; i++) { const rx = R() * W, rl = 8 + R() * 40; for (let k = 0; k < rl; k += 2) rect(x, k % 4 ? '#c87aa8' : '#e8a0c8', rx + (k % 3), GY + 4 + k, 2, 1); }
      for (const px of [200, 680]) { rect(x, '#3a1e36', px - 40, GY + 30, 80, 10); for (let k = 0; k < 60; k += 3) rect(x, '#f0a8c8', px - 30 + k, GY + 33 + (k % 2), 2, 1); }
      for (const lx of [100, 580]) { lampLight(x, lx, GY - 110, '#ffd0a0'); rect(x, '#1e0c1a', lx - 2, GY - 110, 4, 110); rect(x, '#1e0c1a', lx - 2, GY - 112, 18, 3); rect(x, '#ffe9c0', lx + 10, GY - 110, 6, 3); }
    }),
    front: () => layer(61, (x, R) => {
      for (const [a, b] of [[60, 300], [600, 800]]) { rect(x, '#1e0c1a', a, 506, b - a, 3); for (let px = a; px < b; px += 10) rect(x, '#1e0c1a', px, 506, 2, 34); }
      // Someone's umbrella going by
      poly(x, [[400, 486], [470, 486], [435, 466]], '#1e0c1a'); rect(x, '#1e0c1a', 434, 486, 2, 54); rect(x, '#e8406a', 400, 486, 70, 1);
    }),
  };

  // ── SUNSET STRIP AT NIGHT (Travis Scott, Hell of a Night) ───────────────
  const strip = {
    name: 'SUNSET STRIP, LATE',
    sky: () => still(x => {
      sky(x, W, GY, [[0, '#0c0618'], [.38, '#1f0d33'], [.66, '#3d1a5c'], [.84, '#7a2a6a'], [1, '#c04a6a']], { x: 808, y: 70, r: 18, glowR: 70, core: '#efe6ff', glow: '#3a1e5a' });
      stars(x, rng(77), 120, W, 260, ['#ccbbff', '#8a7ad0', '#fff1d6']);
    }),
    clouds: () => layer(71, (x, R) => {
      for (let i = 0; i < 7; i++) streak(x, R() * W, 120 + R() * 160, 140 + R() * 260, R, '#b0407a', '#2a1240');
    }),
    far: () => layer(73, (x, R) => {
      const col = '#1a0c2a', rim = '#8a3a9a';
      for (let px = 0; px < W; px++) { const h = 60 + Math.sin(px / 120) * 26 + Math.sin(px / 41 + 1) * 10; rect(x, col, px, 400 - h, 1, h + 60); if (px % 3 === 0) rect(x, rim, px, 400 - h, 1, 1); }
      drawText(x, 'HOLLYWOOD', 70, 326, { size: 2, color: '#e8e0f0' });
      for (let i = 0; i < 200; i++) rect(x, R() < 0.6 ? '#ffd877' : '#ff7ad9', R() * W, 360 + R() * 40, 1, 1);
      // Capitol Records tower
      for (let s = 0; s < 9; s++) { rect(x, '#120820', 704 - (s % 2) * 2, 250 + s * 17, 76 + (s % 2) * 4, 15); rect(x, '#b266ff', 712, 256 + s * 17, 60, 2); }
      rect(x, '#120820', 740, 200, 4, 50); rect(x, '#ff4444', 739, 196, 6, 6); glow(x, 742, 199, 10, 10, '#ff4444', 0.5);
    }),
    mid: () => layer(79, (x, R) => {
      // Far sidewalk + venues, then a traffic lane in front of them
      const ground = 424;
      rect(x, '#100818', 0, ground, W, GY - ground);
      const venue = (vx, vw, vh, body, trim, sign, signCol, ink) => {
        rect(x, body, vx, ground - vh, vw, vh); rect(x, trim, vx - 3, ground - vh + 10, vw + 6, 26);
        drawText(x, sign, vx + Math.round((vw - PX.lineWidth(sign, { size: 1 })) / 2), ground - vh + 19, { size: 1, color: signCol });
        rect(x, ink, vx + vw / 2 - 12, ground - 40, 24, 40); glow(x, vx + vw / 2, ground - 20, vw / 2, 22, '#ffd877', 0.35);
        rect(x, '#ffd877', vx + 8, ground - 34, 18, 16); rect(x, '#ffd877', vx + vw - 26, ground - 34, 18, 16);
      };
      venue(30, 140, 120, '#ddd8cc', '#cc1122', 'WHISKY A GO GO', '#fff1d6', '#221a14');
      venue(200, 110, 96, '#16121c', '#f0f0f0', 'THE ROXY', '#16121c', '#221a14');
      venue(500, 150, 112, '#f5c518', '#cc1122', 'TOWER RECORDS', '#ffe066', '#221a14');
      venue(700, 120, 92, '#2a1414', '#ff5555', 'RAINBOW', '#ffe0e0', '#221a14');
      // UTOPIA billboard on poles
      rect(x, '#222230', 352, 230, 4, 194); rect(x, '#222230', 452, 230, 4, 194);
      rect(x, '#0a0a14', 330, 176, 148, 66); rect(x, '#2d1247', 334, 180, 140, 58);
      drawText(x, 'UTOPIA', 404 - PX.lineWidth('UTOPIA', { size: 3 }) / 2, 198, { size: 3, color: '#b266ff', outline: '#16061f' });
      glow(x, 404, 248, 70, 10, '#ffd877', 0.4);
      // Palms with magenta rim light
      for (const px of [186, 480, 850]) {
        for (let t = 0; t < 230; t++) rect(x, '#07030d', px + Math.round(Math.sin(t / 60) * 4), ground - t, 6, 1);
        const top = ground - 230;
        for (let f = 0; f < 9; f++) { const a = (f / 9) * Math.PI * 2; for (let k = 0; k < 34; k++) rect(x, '#07030d', px + 3 + Math.cos(a) * k, top + Math.sin(a) * k * 0.5 + k * k / 60, 3, 2); }
        rect(x, '#ff7ad9', px + 6, ground - 200, 1, 160);
      }
      // Traffic lane the background cars use
      rect(x, '#1e1626', 0, ground, W, 20); for (let lx = 0; lx < W; lx += 48) rect(x, '#c8a832', lx, ground + 10, 22, 2);
    }),
    play: () => layer(83, (x, R) => {
      rect(x, '#3a3048', 0, GY - 10, W, 10); rect(x, '#8a7aa8', 0, GY - 10, W, 1);
      rect(x, '#2a2236', 0, GY, W, H - GY); rect(x, '#6a5a88', 0, GY, W, 1);
      for (let sx = 0; sx < W; sx += 48) rect(x, '#221c2e', sx, GY, 1, H - GY);
      for (let i = 0; i < 30; i++) rect(x, '#342a44', R() * W, GY + 6 + R() * 70, 8 + R() * 20, 1);
      // Walk of Fame-ish stars set in the pavement
      for (let sx = 80; sx < W; sx += 192) { rect(x, '#5a2a4a', sx - 12, GY + 30, 26, 18); PX.drawText(x, '★', sx - 2, GY + 35, { size: 1, color: '#f6c35a' }); }
      // Cobra-head street lamps
      for (const lx of [160, 640]) {
        lampLight(x, lx + 34, GY - 150, '#ffd877');
        rect(x, '#16121f', lx, GY - 150, 4, 150); rect(x, '#16121f', lx, GY - 152, 40, 4); rect(x, '#16121f', lx + 26, GY - 150, 16, 5); rect(x, '#fff0c0', lx + 28, GY - 146, 12, 2);
      }
    }),
    front: () => layer(89, (x, R) => {
      // Newspaper boxes and a parking meter at the kerb, in silhouette with neon rim
      for (const px of [300, 820]) { rect(x, '#07030d', px, 500, 26, 40); rect(x, '#07030d', px - 2, 496, 30, 5); rect(x, '#ff7ad9', px - 2, 496, 30, 1); rect(x, '#2a1240', px + 4, 506, 18, 10); }
      rect(x, '#07030d', 560, 498, 4, 42); rect(x, '#07030d', 556, 484, 12, 16); rect(x, '#ff7ad9', 567, 484, 1, 16);
    }),
  };

  const WORLDS = { rooftop: london, nightclub: paris, prairie: kansas, candy: brooklyn, boulevard: strip };
  // Parallax factors, back to front; play moves 1:1 with Jack, front overshoots for depth
  const LAYERS = [
    { id: 'sky', f: 0, depth: 0 },
    { id: 'clouds', f: 0.04, depth: 1, drift: 3 },
    { id: 'far', f: 0.12, depth: 2 },
    { id: 'mid', f: 0.38, depth: 3 },
    { id: 'play', f: 1, depth: 4 },
    { id: 'front', f: 1.35, depth: 9 },
  ];

  /** Paint (once) and register every layer texture for a world. */
  function ensure(scene, env) {
    const w = WORLDS[env];
    for (const L of LAYERS) { const key = `w_${env}_${L.id}`; if (!scene.textures.exists(key)) addTex(scene, key, w[L.id]()); }
  }

  /**
   * Put a world's layers in a scene. Returns { update(scrollX, t) } that
   * slides each layer by its parallax factor (world px). `only` limits layers.
   */
  function mount(scene, env, { only = null } = {}) {
    ensure(scene, env);
    const parts = LAYERS.filter(L => !only || only.includes(L.id)).map(L => {
      const key = `w_${env}_${L.id}`;
      const mkImg = () => scene.add.art(0, 0, key).setOrigin(0, 0).setScrollFactor(0).setDepth(L.depth);
      return { L, imgs: L.f === 0 ? [mkImg()] : [mkImg(), mkImg()] };
    });
    const tileW = W / PX.ART;
    const update = (scrollX = 0, t = 0) => {
      for (const { L, imgs } of parts) {
        if (imgs.length === 1) continue;
        const off = ((scrollX * L.f + t * (L.drift || 0)) % tileW + tileW) % tileW;
        const x0 = -Math.round(off * PX.ART) / PX.ART;
        imgs[0].x = x0; imgs[1].x = x0 + tileW;
      }
    };
    update(0, 0);
    return { update };
  }

  /** Brooklyn's pink rain: screen-space streak layers falling at two speeds. */
  function rain(scene) {
    const key = 'w_rain';
    if (!scene.textures.exists(key)) {
      const [c, x] = mk(W, H), R = rng(5);
      for (let i = 0; i < 420; i++) { const rx = R() * W, ry = R() * H, l = 6 + R() * 10, col = R() < 0.4 ? '#fff0f6' : '#ffb8d8'; for (let k = 0; k < l; k++) rect(x, col, rx - k * 0.35, ry + k, 1, 1); }
      addTex(scene, key, c);
    }
    const imgs = [0, 1].map(() => scene.add.art(0, 0, key).setOrigin(0, 0).setScrollFactor(0).setDepth(8.5).setAlpha(0.55));
    return t => { const y = Math.round((t * 420) % (H / 2)); imgs[0].y = y - H / 2; imgs[1].y = y; };
  }

  /** Song-select postcard: a 1:1 window into the world (no foreground), 220×134 world px. */
  function postcard(scene, env) {
    const key = `card_${env}`, cw = 440, ch = 268, ox = 250, oy = 214;
    if (scene.textures.exists(key)) return key;
    ensure(scene, env);
    const [c, x] = mk(cw, ch);
    for (const L of LAYERS) if (L.id !== 'front') x.drawImage(scene.textures.get(`w_${env}_${L.id}`).getSourceImage(), -ox, -oy);
    return addTex(scene, key, c);
  }

  root.WORLDS = { WORLDS, LAYERS, mount, ensure, rain, postcard, name: env => WORLDS[env].name };
})(window);
