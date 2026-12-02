// ── Rooms and screen backdrops (Golden Hour) ───────────────────────────────
// Jack's bedroom (title), the record room, the song-select dusk and the
// character sheet, painted once at 2×. Browser global `ROOMS`.

(function (root) {
  const { mk, rect, disc, sky, glow, poly, addTex, rng } = PX;

  // ── Album covers on the bedroom wall, 1 px detail (canvas px) ────────────
  function posterFrame(x, px, py, w, h) {
    rect(x, '#1a0c14', px - 3, py - 3, w + 6, h + 6); rect(x, '#8a5a2a', px - 2, py - 2, w + 4, h + 4);
    rect(x, '#c98a2a', px - 2, py - 2, w + 4, 1); rect(x, '#5a3418', px - 2, py + h + 1, w + 4, 1);
    rect(x, '#0e060a', px + 2, py + h + 3, w + 2, 3);   // drop shadow on the wall
  }
  function candyRain(x, px, py) {
    const w = 72, h = 96; posterFrame(x, px, py, w, h);
    rect(x, '#d9c6a0', px, py, w, h); rect(x, '#efe2c4', px, py, w, 24);
    disc(x, px + 31, py + 9, 4, '#c81a10'); disc(x, px + 39, py + 9, 4, '#c81a10'); poly(x, [[px + 27, py + 10], [px + 43, py + 10], [px + 35, py + 19]], '#c81a10');
    rect(x, '#ff6a50', px + 30, py + 7, 2, 2);
    rect(x, '#2a1a18', px + 6, py + 7, 16, 2); rect(x, '#2a1a18', px + 6, py + 12, 12, 2); rect(x, '#2a1a18', px + 50, py + 9, 16, 2);
    [[6, '#a87048'], [21, '#c89060'], [36, '#8a5a38'], [51, '#b07a50']].forEach(([fx, skin]) => {
      const X = px + fx, Y = py + 30;
      rect(x, '#141018', X, Y + 9, 14, 46); rect(x, '#2a2430', X + 1, Y + 9, 2, 46);   // suit, lit edge
      rect(x, '#f3ece6', X + 5, Y + 9, 4, 6); rect(x, '#141018', X + 6, Y + 10, 2, 8);   // collar + tie
      rect(x, '#08060a', X + 6, Y + 40, 2, 15);
      disc(x, X + 7, Y + 4, 4, skin); rect(x, '#1a0c08', X + 3, Y - 1, 9, 3); rect(x, '#1a0c08', X + 4, Y + 4, 2, 1); rect(x, '#1a0c08', X + 8, Y + 4, 2, 1);
    });
    PX.drawText(x, 'CANDY RAIN', px + 6, py + 86, { size: 1, color: '#2a1a18' });
  }
  function wichita(x, px, py) {
    const w = 68, h = 92; posterFrame(x, px, py, w, h);
    rect(x, '#c8282a', px, py, w, h); rect(x, '#a81c20', px, py + 70, w, 22); rect(x, '#f0e8d0', px, py, w, 20);
    PX.drawText(x, 'WICHITA', px + 4, py + 3, { size: 1, color: '#2a1a18' }); PX.drawText(x, 'LINEMAN', px + 4, py + 11, { size: 1, color: '#c8282a' });
    const cx = px + 34, cy = py + 46;
    disc(x, cx, cy - 6, 14, '#b88838'); disc(x, cx - 3, cy - 10, 5, '#e0b860');
    poly(x, [[cx - 12, cy - 2], [cx + 12, cy - 2], [cx + 10, cy + 14], [cx, cy + 19], [cx - 10, cy + 14]], '#ffcca0');
    rect(x, '#e0a07a', cx + 6, cy - 2, 4, 16); rect(x, '#b88838', cx - 13, cy - 6, 26, 5);
    rect(x, '#336688', cx - 7, cy + 3, 4, 2); rect(x, '#336688', cx + 3, cy + 3, 4, 2); rect(x, '#e0a07a', cx - 1, cy + 5, 2, 6);
    rect(x, '#b86850', cx - 5, cy + 13, 10, 2); rect(x, '#fff1d6', cx - 4, cy + 13, 8, 1);
    poly(x, [[cx - 22, py + 92], [cx - 14, cy + 20], [cx + 14, cy + 20], [cx + 22, py + 92]], '#8a2010');
    poly(x, [[cx - 5, cy + 20], [cx + 5, cy + 20], [cx, cy + 30]], '#f0e8d0');
    for (let i = 0; i < 4; i++) rect(x, '#f0c0b0', px + 4, py + 74 + i * 4, 18 + (i % 2) * 6, 1);
  }
  function ram(x, px, py) {
    const w = 80, h = 100; posterFrame(x, px, py, w, h);
    rect(x, '#08080c', px, py, w, h);
    const cx = px + 40, cy = py + 46;
    for (let dy = -30; dy <= 30; dy++) {
      const hw = Math.round(Math.sqrt(1 - Math.pow(dy / 31, 2)) * 26 * (dy > 8 ? 1 - (dy - 8) / 50 : 1));
      for (let dx = -hw; dx < hw; dx++) {
        const left = dx < 0, t = (dx + hw) / (hw * 2 || 1);
        const shade = left ? ['#7a7a84', '#a8a8b2', '#d0d0da', '#f0f0f8'][Math.min(3, (t * 5 + (dy < -10 ? 1 : 0)) | 0)] : ['#ffe066', '#f0b820', '#c88a10', '#8a5a08'][Math.min(3, ((t - 0.5) * 7) | 0)];
        if (dx === -1 || dx === 0) continue;
        rect(x, shade, cx + dx, cy + dy, 1, 1);
      }
    }
    rect(x, '#0a0a14', cx - 25, cy - 6, 50, 14); rect(x, '#2a2a5a', cx - 22, cy - 5, 14, 3); rect(x, '#5a3a10', cx + 3, cy - 5, 14, 3);
    rect(x, '#fff8e0', cx - 20, cy - 4, 3, 1); rect(x, '#fff8e0', cx + 6, cy - 4, 3, 1);
    rect(x, '#ffaa00', cx + 24, cy - 6, 4, 18);
    for (let i = 0; i < 3; i++) rect(x, '#d8d8e0', px + 4, py + 4 + i * 4, 22 - i * 4, 1);
  }
  function alivePoster(x, px, py) {
    const w = 66, h = 88; posterFrame(x, px, py, w, h);
    rect(x, '#f0ebe2', px, py, w, h); rect(x, '#4a4a48', px, py, w, 14); rect(x, '#fffff0', px + 22, py + 6, 14, 6);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) { rect(x, ['#cc5544', '#bb4433', '#dd6655'][(r + c) % 3], px + 38 + c * 9 + (r % 2) * 4, py + 15 + r * 7, 8, 6); }
    rect(x, '#f5f5f5', px + 1, py + h - 28, w - 2, 3); rect(x, '#f5f5f5', px + 1, py + h - 14, w - 2, 3);
    for (let i = 0; i < 12; i++) rect(x, '#d8d8d8', px + 3 + i * 5, py + h - 28, 2, 17);
    const fx = px + 8, fy = py + 18;
    rect(x, '#aabbcc', fx + 3, fy + 40, 16, 22); rect(x, '#8a9aac', fx + 10, fy + 44, 2, 18);
    rect(x, '#f8f8f8', fx + 3, fy + 20, 16, 21); rect(x, '#d8d8d8', fx + 15, fy + 20, 4, 21);
    rect(x, '#a8805a', fx - 1, fy + 23, 4, 12); rect(x, '#a8805a', fx + 19, fy + 23, 4, 12);
    disc(x, fx + 11, fy + 12, 6, '#a8805a'); rect(x, '#1a1a1a', fx + 4, fy + 1, 14, 9); rect(x, '#2a2a2a', fx + 3, fy + 7, 16, 4); rect(x, '#fff', fx + 9, fy + 3, 4, 1);
    PX.drawText(x, 'ALIVE!', px + 4, py + h - 9, { size: 1, color: '#c82a1a' });
  }

  /**
   * Jack's bedroom at golden hour, painted at the fine grid. The sun comes in
   * low through the blinds and throws stripes across the desk and floor.
   * Returns the centre monitor's screen centre (world px) for the zoom.
   */
  // Centre monitor screen, canvas px (the title camera zooms into it)
  const SCREEN = { x: 424, y: 156, w: 192, h: 136 };

  function title(scene) {
    if (scene.textures.exists('room_title')) return;
    const [c, x] = mk(960, 540);
    // Wall: dusky plaster, warmer toward the window, ceiling in shadow
    sky(x, 960, 372, [[0, '#1e1024'], [.12, '#2e1830'], [.6, '#3e2238'], [1, '#48283c']]);
    glow(x, 170, 170, 420, 260, '#563044', 0.8);
    rect(x, '#24121c', 0, 360, 960, 12); rect(x, '#6a3a40', 0, 360, 960, 1); rect(x, '#160a10', 0, 371, 960, 1);
    // Floor: planks running to a vanishing point behind the chair
    rect(x, '#2a1610', 0, 372, 960, 168);
    for (let k = -14; k <= 14; k++) for (let s = 0; s <= 168; s++) { const t = s / 168; rect(x, '#1e0e0a', 520 + k * 70 * t * 1.6 + k * 4, 372 + s, 1, 1); }
    for (let y = 380; y < 540; y += 6 + ((y - 372) / 10 | 0)) rect(x, '#24120c', 0, y, 960, 1);
    // Rug
    poly(x, [[300, 440], [740, 440], [820, 540], [220, 540]], '#5a2238', 1);
    poly(x, [[312, 448], [728, 448], [800, 540], [240, 540]], '#7a3048', 1);
    for (let k = 0; k < 6; k++) poly(x, [[330 + k * 70, 456], [350 + k * 70, 456], [300 + k * 92, 540], [272 + k * 92, 540]], '#c98a2a', 0.3);

    // Window: dusk over a skyline, blinds half raised
    const wx = 46, wy = 54, ww = 240, wh = 236;
    rect(x, '#1a0c10', wx - 2, wy - 2, ww + 4, wh + 4); rect(x, '#5a3420', wx, wy, ww, wh); rect(x, '#8a5a30', wx, wy, ww, 2);
    const [sc, sx] = mk(ww - 16, wh - 16);
    sky(sx, ww - 16, wh - 16, [[0, '#3a1e4a'], [.3, '#93345a'], [.55, '#e0623f'], [.75, '#f8a85a'], [1, '#ffd98f']], { x: 150, y: 168, r: 22, glowR: 64, core: '#fff0c2', glow: '#ffd27a' });
    const R = rng(31); let bx = -2;
    while (bx < ww - 16) { const bw = 8 + (R() * 22 | 0), top = 150 + (R() * 50 | 0); rect(sx, '#3a1d3a', bx, top, bw, 220 - top); rect(sx, '#d07068', bx, top, bw, 1); for (let k = top + 4; k < 216; k += 6) for (let q = bx + 2; q < bx + bw - 2; q += 5) if (R() < 0.3) rect(sx, '#ffc46b', q, k, 2, 3); bx += bw + 1; }
    for (let r = 0; r < 70; r++) { const hw = Math.round(9 * r / 70) + 1; rect(sx, '#4a2240', 60 - hw, 130 + r, hw * 2, 1); }
    [[40, 60], [52, 56], [150, 40]].forEach(([bx2, by]) => { rect(sx, '#2a1430', bx2, by, 3, 1); rect(sx, '#2a1430', bx2 + 3, by - 1, 3, 1); });
    x.drawImage(sc, wx + 8, wy + 8);
    rect(x, '#5a3420', wx + ww / 2 - 3, wy, 6, wh); rect(x, '#5a3420', wx, wy + 132, ww, 6); rect(x, '#8a5a30', wx + ww / 2 - 3, wy, 1, wh);
    for (let i = 0; i < 9; i++) { rect(x, '#d8b8a8', wx + 6, wy + 8 + i * 6, ww - 12, 4); rect(x, '#9a7878', wx + 6, wy + 11 + i * 6, ww - 12, 1); }
    rect(x, '#e8d0c0', wx + 6, wy + 62, ww - 12, 3);
    rect(x, '#c8a898', wx + ww - 20, wy + 62, 1, 110); disc(x, wx + ww - 20, wy + 174, 2, '#c8a898');
    rect(x, '#5a3420', wx - 10, wy + wh, ww + 20, 8); rect(x, '#a8743a', wx - 10, wy + wh, ww + 20, 2);
    // Sill: succulent + a little speaker
    rect(x, '#b8604a', wx + 20, wy + wh - 16, 22, 16); rect(x, '#d8805a', wx + 20, wy + wh - 16, 22, 2);
    for (const [lx, ly] of [[24, -26], [30, -32], [36, -24], [28, -20], [34, -18]]) disc(x, wx + lx, wy + wh + ly, 4, '#5a8a5a');
    rect(x, '#1e1720', wx + 180, wy + wh - 26, 22, 26); disc(x, wx + 191, wy + wh - 12, 6, '#3d3046'); disc(x, wx + 191, wy + wh - 22, 2, '#3d3046');

    // Sunlight thrown through the window, mullions and slats as shadow bars
    // Four panes land on the floor as skewed patches, striped by the blind slats
    const pane = (px0, py0) => {
      const q = [[px0, py0], [px0 + 96, py0], [px0 + 150, py0 + 46], [px0 + 54, py0 + 46]];
      const [lc, lx] = mk(960, 540);
      poly(lx, q, '#ff9a5a', 0.3);
      for (let y = py0; y < py0 + 46; y += 5) lx.clearRect(0, y, 960, 2);
      x.drawImage(lc, 0, 0);
    };
    pane(150, 392); pane(254, 392); pane(206, 444); pane(310, 444);
    poly(x, [[wx + ww, wy + 70], [wx + ww + 40, wy + 70], [wx + ww + 170, 372], [wx + ww + 60, 372]], '#ff9a5a', 0.08);

    // Fairy lights along the top of the wall
    for (let t = 0; t <= 920; t++) {
      const seg = (t % 230) / 230, ly = 22 + Math.round(Math.sin(seg * Math.PI) * 16);
      rect(x, '#1a0c10', 20 + t, ly, 1, 1);
      if (t % 23 === 11) { glow(x, 20 + t, ly + 5, 10, 9, '#ffb55e', 0.5); rect(x, '#ffb55e', 19 + t, ly + 2, 3, 4); rect(x, '#fff0c0', 20 + t, ly + 3, 1, 2); }
    }

    // Posters
    candyRain(x, 312, 86); ram(x, 650, 64); wichita(x, 752, 78); alivePoster(x, 842, 70);

    // Guitar leaning by the window
    poly(x, [[66, 300], [72, 296], [96, 420], [88, 422]], '#3a2014'); rect(x, '#d8c0a0', 70, 292, 6, 10);
    disc(x, 98, 432, 22, '#c8642a'); disc(x, 92, 404, 16, '#c8642a'); disc(x, 98, 432, 18, '#e0803a'); disc(x, 92, 404, 12, '#e0803a');
    disc(x, 95, 418, 5, '#1a0c08'); rect(x, '#3a2014', 88, 440, 18, 3); rect(x, '#ffd8a0', 84, 396, 2, 30);

    // Record shelf + turntable, right
    rect(x, '#3a2210', 840, 250, 110, 122); rect(x, '#6a4a28', 840, 250, 110, 3); rect(x, '#24140a', 840, 310, 110, 4);
    for (let k = 0; k < 14; k++) rect(x, ['#1e1720', '#c84a3a', '#3a2a5a', '#f6c35a', '#5a9a6a', '#1e1720', '#d87050'][k % 7], 846 + k * 7, 318 + (k % 3), 6, 50);
    rect(x, '#2a2236', 846, 228, 90, 22); rect(x, '#4a3e5a', 846, 228, 90, 1); disc(x, 878, 236, 11, '#0a0a0c'); disc(x, 878, 236, 4, '#c84a3a'); rect(x, '#c8c0d0', 910, 232, 2, 12);

    // Desk
    const dy = 318;
    rect(x, '#5a3420', 296, dy, 512, 14); rect(x, '#8a5a30', 296, dy, 512, 2); rect(x, '#3a2014', 296, dy + 14, 512, 16); rect(x, '#24120a', 296, dy + 29, 512, 2);
    rect(x, '#2a160c', 312, dy + 30, 14, 100); rect(x, '#2a160c', 778, dy + 30, 14, 100);
    // Side monitors
    for (const [mx, glowCol] of [[312, '#4a2a6a'], [632, '#2a4a4a']]) {
      rect(x, '#0e0a12', mx - 1, 205, 102, 96); rect(x, '#2a2236', mx, 206, 100, 94); rect(x, '#4a3e5a', mx, 206, 100, 1);
      rect(x, '#140e1c', mx + 4, 210, 92, 80); glow(x, mx + 50, 250, 50, 40, glowCol, 0.5);
      rect(x, '#2a2236', mx + 44, 300, 12, 14); rect(x, '#2a2236', mx + 32, 312, 36, 4);
    }
    for (let k = 0; k < 8; k++) rect(x, ['#f6c35a', '#8fe0c0', '#ff9a5a', '#b49cff'][k % 4], 640 + (k % 3) * 8, 216 + k * 9, 24 + (k * 13) % 40, 2);
    rect(x, '#93345a', 320, 216, 50, 36); for (let k = 0; k < 4; k++) rect(x, '#7a6070', 320, 258 + k * 7, 70 - k * 10, 2);
    // Centre monitor: the TRACKZ song list (the camera zooms into this)
    const cm = { x: 418, y: 150, w: 204, h: 156 };
    glow(x, 520, 230, 170, 130, '#5a2a48', 0.6);
    rect(x, '#0a060c', cm.x - 1, cm.y - 1, cm.w + 2, cm.h + 2); rect(x, '#241c2e', cm.x, cm.y, cm.w, cm.h); rect(x, '#4a3e5a', cm.x, cm.y, cm.w, 1);
    const scr = SCREEN;
    const [mc, mx2] = mk(scr.w, scr.h);
    sky(mx2, scr.w, scr.h, [[0, '#1c1333'], [.45, '#4a2257'], [.8, '#93345a'], [1, '#d4513f']], { x: scr.w / 2, y: scr.h + 30, r: 24, glowR: 60, core: '#ffc46e', glow: '#f08a4b' });
    PX.drawText(mx2, 'TRACKZ', 8, 8, { size: 2, bold: true, color: '#f6c35a', outline: '#2a120c', hi: '#fff0c0' });
    ['#ff6b35', '#c0c0c0', '#daa520', '#da70d6'].forEach((col, i) => {
      const ry = 34 + i * 22;
      if (!i) { rect(mx2, '#2a120c', 4, ry - 3, 100, 20); rect(mx2, '#f6c35a', 4, ry - 3, 100, 1); rect(mx2, '#f6c35a', 4, ry + 16, 100, 1); }
      rect(mx2, '#2a120c', 7, ry - 1, 16, 16); rect(mx2, col, 8, ry, 14, 14);
      rect(mx2, i ? '#e8d0c8' : '#f6c35a', 28, ry + 3, 46 - i * 5, 3); rect(mx2, '#a08090', 28, ry + 9, 30, 2);
    });
    rect(mx2, '#2a120c', 110, 30, 76, 76); x.drawImage(mc, scr.x, scr.y);
    // a tiny postcard of London on the right of the screen
    const [pc, px2] = mk(72, 72);
    sky(px2, 72, 72, [[0, '#4a2257'], [.5, '#d4513f'], [1, '#ffd98f']], { x: 48, y: 50, r: 8, glowR: 20, core: '#fff0c2', glow: '#ffd27a' });
    for (let k = 0; k < 72; k += 9) { const t = 44 + (k * 7) % 16; rect(px2, '#3a1d3a', k, t, 9, 72 - t); rect(px2, '#d07068', k, t, 9, 1); }
    x.drawImage(pc, scr.x + 112, scr.y + 32);
    rect(x, '#241c2e', 510, cm.y + cm.h, 20, 10); rect(x, '#241c2e', 490, cm.y + cm.h + 8, 60, 4);
    // Keyboard, mouse, mug with steam, desk lamp
    rect(x, '#14101e', 452, dy + 2, 120, 12); for (let k = 0; k < 22; k++) rect(x, '#2e2840', 455 + k * 5, dy + 4, 4, 3), rect(x, '#2e2840', 455 + k * 5, dy + 8, 4, 3);
    rect(x, '#ff9a5a', 452, dy + 13, 120, 1);
    rect(x, '#14101e', 586, dy + 4, 12, 9); rect(x, '#ff5a4e', 591, dy + 4, 2, 2);
    rect(x, '#c84a3a', 392, dy - 22, 20, 22); rect(x, '#e86a50', 392, dy - 22, 3, 22); rect(x, '#3a1810', 393, dy - 21, 18, 3); rect(x, '#c84a3a', 412, dy - 17, 5, 3); rect(x, '#c84a3a', 415, dy - 14, 2, 8);
    for (let k = 0; k < 12; k++) rect(x, '#c8a8b8', 398 + Math.round(Math.sin(k / 2) * 3), dy - 26 - k * 2, 1, 1);
    const lx2 = 778;
    rect(x, '#2a160c', lx2, dy - 66, 3, 66); rect(x, '#2a160c', lx2 - 10, dy - 4, 22, 4);
    poly(x, [[lx2 - 16, dy - 84], [lx2 + 16, dy - 84], [lx2 + 10, dy - 66], [lx2 - 10, dy - 66]], '#c98a2a'); rect(x, '#f6c35a', lx2 - 15, dy - 84, 30, 1);
    poly(x, [[lx2 - 10, dy - 66], [lx2 + 10, dy - 66], [lx2 + 28, dy], [lx2 - 28, dy]], '#ffd27a', 0.12); glow(x, lx2, dy - 2, 44, 7, '#ffd27a', 0.6);
    // PC tower with a coral light strip
    rect(x, '#140e1c', 806, 340, 40, 108); rect(x, '#2a2236', 806, 340, 40, 2); rect(x, '#ff5a4e', 810, 346, 2, 96); glow(x, 811, 394, 12, 50, '#ff5a4e', 0.35);

    // Jack from behind: only the back of his head and headphones peek over the chair
    const chx = 520;
    disc(x, chx, 268, 30, '#c98a10'); disc(x, chx - 2, 266, 28, '#f4c430');
    for (let k = 0; k < 9; k++) rect(x, '#ffe48a', chx - 22 + k * 5, 248 + (k % 3) * 3, 2, 8);
    for (let k = 0; k < 8; k++) { const sx2 = chx - 26 + k * 7 + (k % 2) * 2, h = 8 + (k * 5) % 7; poly(x, [[sx2, 250], [sx2 + 8, 250], [sx2 + 3 + (k % 3), 250 - h]], k % 2 ? '#f4c430' : '#c98a10'); }
    rect(x, '#ffd9a0', chx - 30, 256, 2, 22);   // window rim light on his hair
    for (let a = 200; a <= 340; a += 2) { const r = a * Math.PI / 180; rect(x, '#1e1720', chx + Math.cos(r) * 30, 272 + Math.sin(r) * 30, 4, 4); }
    for (const sd of [-1, 1]) { rect(x, '#1e1720', chx + sd * 32 - 7, 260, 14, 26); rect(x, '#3d3046', chx + sd * 32 - 5, 262, 10, 22); rect(x, '#6a5a78', chx + sd * 32 - 4, 264, 2, 8); }
    // Gaming chair in front of him: tall back with a headrest, wide enough to hide his shoulders
    const top = 286, bw = 140;
    rect(x, '#0e0a12', chx - bw / 2 - 1, top - 1, bw + 2, 470 - top + 1);
    rect(x, '#1e1828', chx - bw / 2, top, bw, 470 - top);
    rect(x, '#0e0a12', chx - bw / 2 - 1, top - 1, 3, 3); rect(x, '#0e0a12', chx + bw / 2 - 2, top - 1, 3, 3);   // rounded top corners
    rect(x, '#c84a3a', chx - bw / 2 + 6, top + 6, 10, 176); rect(x, '#c84a3a', chx + bw / 2 - 16, top + 6, 10, 176);
    rect(x, '#e86a50', chx - bw / 2 + 6, top + 6, 2, 176);
    rect(x, '#2a2236', chx - 44, top + 6, 88, 176);
    rect(x, '#0e0a12', chx - 30, top + 6, 60, 26); rect(x, '#3a3046', chx - 28, top + 8, 56, 22);   // headrest pad
    for (let k = top + 44; k < 460; k += 14) rect(x, '#241c30', chx - 40, k, 80, 1);
    rect(x, '#3a3046', chx - bw / 2, top, bw, 1); rect(x, '#ffc27a', chx - bw / 2, top + 1, 2, 120);   // window light on the chair edge
    rect(x, '#0e0a12', chx - 74, 456, 148, 16); rect(x, '#2a2236', chx - 72, 456, 144, 3);
    rect(x, '#0e0a12', chx - 6, 472, 12, 36); poly(x, [[chx - 60, 512], [chx + 60, 512], [chx + 40, 504], [chx - 40, 504]], '#0e0a12');
    for (const wx2 of [-60, -20, 20, 60]) disc(x, chx + wx2, 518, 5, '#0e0a12');
    // Corners fall into shadow
    for (const [cx2, cy2] of [[0, 540], [960, 540], [0, 0], [960, 0]]) glow(x, cx2, cy2, 260, 170, '#120810', 0.9);
    addTex(scene, 'room_title', c);
  }

  /** Song select backdrop: dusk sky, sun sinking off the bottom, a far skyline. */
  function menuBg(scene) {
    const [c, x] = mk(960, 540);
    sky(x, 960, 540, [[0, '#1c1333'], [.38, '#4a2257'], [.66, '#93345a'], [.86, '#d4513f'], [1, '#f08a4b']], { x: 480, y: 600, r: 80, glowR: 190, core: '#ffc46e', glow: '#f08a4b' });
    const R = rng(8);
    for (let i = 0; i < 90; i++) rect(x, R() < 0.5 ? '#d8c0e8' : '#8a70a0', R() * 960, R() * 160, 1, 1);
    let bx = 0;
    while (bx < 960) { const bw = 20 + R() * 50 | 0, top = 470 + R() * 46 | 0; rect(x, '#2a1430', bx, top, bw, 540 - top); rect(x, '#b85a6a', bx, top, bw, 1); for (let k = top + 6; k < 540; k += 10) for (let w = bx + 4; w < bx + bw - 4; w += 8) if (R() < 0.25) rect(x, '#ffc46b', w, k, 3, 4); bx += bw; }
    addTex(scene, 'menu_bg', c);
  }

  /** Record room: wood panels, a dusk window, warm lamp, rug. Frames, turntable and people are added by the scene. */
  function record(scene) {
    if (scene.textures.exists('room_record')) return;
    const [c, x] = mk(960, 540);
    rect(x, '#2a1620', 0, 0, 960, 380);
    for (let px = 0; px < 960; px += 80) { rect(x, '#3a2028', px + 4, 30, 72, 340); rect(x, '#4a2a30', px + 4, 30, 72, 2); rect(x, '#1e0e16', px + 4, 368, 72, 2); }
    rect(x, '#5a3020', 0, 236, 960, 8); rect(x, '#8a5030', 0, 236, 960, 2);   // chair rail
    // Window with dusk behind the turntable
    const [wc, wx] = mk(160, 110);
    sky(wx, 160, 110, [[0, '#4a2257'], [.5, '#d4513f'], [1, '#ffd98f']], { x: 110, y: 90, r: 14, glowR: 40, core: '#fff0c2', glow: '#ffd27a' });
    rect(x, '#2e1c0a', 396, 252, 168, 118); x.drawImage(wc, 400, 256); rect(x, '#2e1c0a', 478, 256, 4, 110);
    glow(x, 480, 312, 180, 70, '#5a3028', 0.3);
    // Floor + rug
    rect(x, '#3a2214', 0, 380, 960, 160); rect(x, '#5a3a20', 0, 376, 960, 6);
    for (let px = 34; px < 960; px += 68) rect(x, '#2a160c', px, 382, 2, 158);
    rect(x, '#6a2a3a', 280, 440, 400, 70); rect(x, '#f6c35a', 288, 446, 384, 2); rect(x, '#f6c35a', 288, 502, 384, 2);
    for (let k = 300; k < 670; k += 20) rect(x, '#8a3a4a', k, 456, 10, 36);
    // Floor lamp, right
    rect(x, '#1e1018', 880, 180, 4, 200); poly(x, [[860, 160], [904, 160], [896, 186], [868, 186]], '#e8a050');
    glow(x, 882, 200, 80, 90, '#ffb060', 0.25); glow(x, 882, 396, 90, 14, '#ffb060', 0.4);
    // Crates of vinyl along the wall
    for (const cx of [130, 760]) { rect(x, '#6a4020', cx, 330, 70, 50); rect(x, '#8a5a30', cx, 330, 70, 3); for (let k = 0; k < 9; k++) rect(x, ['#1e1720', '#3a2a5a', '#5a1e2a'][k % 3], cx + 4 + k * 7, 312 + (k % 3) * 2, 6, 22); }
    addTex(scene, 'room_record', c);
  }

  /** Character sheet backdrop: plum vellum with a dithered vignette. */
  function sheet(scene) {
    if (scene.textures.exists('sheet_bg')) return;
    const [c, x] = mk(960, 540);
    sky(x, 960, 540, [[0, '#24183f'], [.5, '#2e1a40'], [1, '#1c1028']]);
    glow(x, 480, 270, 480, 270, '#3a2250', 0.6);
    addTex(scene, 'sheet_bg', c);
  }

  /** Paint every room/backdrop once (BootScene). */
  function buildAll(scene) { title(scene); menuBg(scene); record(scene); sheet(scene); }

  /** World point the title camera zooms into: the song list on the centre screen. */
  const monitor = { x: (SCREEN.x + SCREEN.w * 0.3) / PX.ART, y: (SCREEN.y + SCREEN.h * 0.35) / PX.ART };

  root.ROOMS = { buildAll, monitor };
})(window);
