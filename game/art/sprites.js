// ── Sprites at the fine grid ───────────────────────────────────────────────
// Jack, the wizard, obstacles, banners, hearts, flagpole, door. Every texture
// is painted at 2× (PX.ART) and shown at scale 0.5. Browser global `SPRITES`.

(function (root) {
  const { mk, rect, disc, sprite, outline, addTex, mix, poly } = PX;
  const INK = '#2a1420';   // sprite outline: warm near-black

  /**
   * A shaded limb: capsule from (ax,ay) to (bx,by), radius r. Light comes from
   * the front (+x) and above, so the leading edge picks up the sunset rim.
   */
  function limb(ctx, ax, ay, bx, by, r, pal) {
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1;
    const L = [0.86, -0.5];
    const x0 = Math.floor(Math.min(ax, bx) - r - 1), x1 = Math.ceil(Math.max(ax, bx) + r + 1);
    const y0 = Math.floor(Math.min(ay, by) - r - 1), y1 = Math.ceil(Math.max(ay, by) + r + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
      const cx = ax + dx * t, cy = ay + dy * t, nx = px - cx, ny = py - cy, d = Math.hypot(nx, ny);
      if (d > r) continue;
      const dot = d ? (nx * L[0] + ny * L[1]) / d : 0;
      let col = pal.base;
      if (d > r - 1.2 && dot > 0.35) col = pal.rim;
      else if (dot < -0.25 && d > r * 0.3) col = pal.shade;
      ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1);
    }
  }

  /** End point of a two-segment limb from `start`, angles in degrees from straight down (+ = forward). */
  function joint(x, y, len, deg) { const a = deg * Math.PI / 180; return [x + Math.sin(a) * len, y + Math.cos(a) * len]; }

  // ── Jack ────────────────────────────────────────────────────────────────
  // Lean runner build, facing right: longer spiky blond hair, over-ear
  // headphones, white tech tee with a race bib, navy split shorts, white
  // socks, coral shoes, a Garmin on the wrist. Head and tee are hand-placed
  // pixels; limbs are posed capsules.
  const HEAD = [
    '..h...h....h......',
    '.hh..hh..hhh..h...',
    'dhhhhhhkkhhhhhh.h.',
    'dHhhhhhkKhhhLLhhh.',
    'dHhhhhkKKhhhhhhhhh',
    'hdHhhhkKKkhhhHhhHh',
    '.dHhhkKmKKkhsHsHs.',
    'dHHhhkKmKKkssssSsr',
    '.dHhhkKmKKksssEes.',
    'dHhhhkKKKKkssssess',
    '.dHhhkkKKkksssssr.',
    '..dHhhkkkkSsssTTs.',
    '...dHhSSsssssss...',
    '....hSSssssssS....',
    '.....SSSsssSS.....',
  ];
  const TEE = [
    '..WWwwwww...',
    '.WwwwwwwwwW.',
    'WVwwwwwwwwwr',
    'WVwwwwwwwwwr',
    'WVwwBBBBBwwr',
    'WVwwBbbbBwwr',
    'WVwwBbBbBwwr',
    'WVwwBBBBBwwr',
    'WVwwwwwwwwwr',
    'WVwwwwwwwwwr',
    '.VWwwwwwwwwr',
    '.VWwwwwwwwr.',
    '.VWwwwwwwwr.',
    '.VVWWWWWWWW.',
  ];
  const SHOE_FLAT = ['..pooo..', '.poooll.', 'poooooll', 'uuuuuuuu'];
  const SHOE_TOE = ['.oo..', 'pool.', 'poool', '.uool', '..uuo', '...uu'];

  const JACK_W = 40, JACK_H = 56;

  function jackPal(rim) {
    return {
      h: '#f4c430', H: '#c98a10', L: '#ffe48a', d: '#9a6a12',
      k: '#1e1720', K: '#3d3046', m: '#6a5a78',
      s: '#ffcb9a', S: '#e0a07a', T: '#b8705a', e: '#1e1720', E: '#fff1d6',
      w: '#f3ece6', W: '#c9bcc4', V: '#8a7d8c', B: '#fff8ee', b: '#c84a3a',
      o: '#ff5a4e', p: '#c43a3a', l: '#ff9a7a', u: '#ffe7d6',
      r: rim,
    };
  }

  /**
   * One Jack frame. pose = { bob, near:[thighDeg, shinDeg], far:[…], armN:[upper, fore], armF:[…] }
   * (degrees from straight down, + = forward). Near limbs go over the tee, far limbs behind and darker.
   */
  function drawJack(ctx, pose, P) {
    const cx = 19, bob = pose.bob || 0;
    const hipY = 31 + bob, shY = 18 + bob;
    const skin = { base: P.s, shade: P.S, rim: mix(P.s, P.r, 0.5) };
    const skinFar = { base: P.S, shade: P.T, rim: P.s };
    const shorts = { base: '#2a3660', shade: '#1a2240', rim: mix('#4a5a90', P.r, 0.3) };
    const shortsFar = { base: '#202a4c', shade: '#141a32', rim: '#3a4a7a' };
    const sleeve = { base: P.w, shade: P.W, rim: '#fffaf4' };
    const sleeveFar = { base: P.W, shade: P.V, rim: P.w };

    const leg = ([th, sh], near) => {
      const hx = cx + (near ? 1 : -1), [kx, ky] = joint(hx, hipY, 11, th), [fx, fy] = joint(kx, ky, 11.5, th + sh);
      const sk = near ? skin : skinFar;
      limb(ctx, hx, hipY, kx, ky, 2.5, sk);
      limb(ctx, kx, ky, fx, fy, 2, sk);
      const [sx, sy] = joint(hx, hipY, 3.5, th);   // split shorts: upper thigh only
      limb(ctx, hx, hipY - 1, sx, sy, 3, near ? shorts : shortsFar);
      const back = th + sh < -50;   // foot kicked up behind: toes point down
      const pal2 = near ? P : { ...P, o: '#d84a40', l: '#ff7a64', u: '#d8c6bc' };
      disc(ctx, Math.round(fx), Math.round(fy) - 1, 1, near ? P.u : '#d8c6bc');   // sock
      if (back) sprite(ctx, SHOE_TOE, pal2, Math.round(fx) - 3, Math.round(fy) - 2);
      else sprite(ctx, SHOE_FLAT, pal2, Math.round(fx) - 3, Math.round(fy) - 1);
    };
    const arm = ([up, fore], near) => {
      const sx = cx + (near ? 0 : -2), [ex, ey] = joint(sx, shY, 7.5, up), [hx, hy] = joint(ex, ey, 7, up + fore);
      const sk = near ? skin : skinFar;
      if (near) {   // a darker rim first, so the arm separates from the tee behind it
        const edge = { base: P.V, shade: P.V, rim: P.V };
        limb(ctx, sx, shY, ex, ey, 2.6, edge); limb(ctx, ex, ey, hx, hy, 2.2, edge);
      }
      limb(ctx, sx, shY, ex, ey, 1.8, sk);
      limb(ctx, ex, ey, hx, hy, 1.6, sk);
      const [vx, vy] = joint(sx, shY, 3, up);   // short sleeve
      limb(ctx, sx, shY, vx, vy, 2.5, near ? sleeve : sleeveFar);
      disc(ctx, Math.round(hx), Math.round(hy), 1, sk.base);
      if (near) {   // Garmin on the wrist
        const [wx, wy] = joint(ex, ey, 5.5, up + fore);
        rect(ctx, '#1e1720', Math.round(wx) - 1, Math.round(wy) - 1, 3, 2); rect(ctx, '#8fe0c0', Math.round(wx), Math.round(wy) - 1, 1, 1);
      }
    };

    arm(pose.armF, false);
    leg(pose.far, false);
    sprite(ctx, TEE, P, cx - 6, 16 + bob);
    leg(pose.near, true);
    rect(ctx, P.S, cx - 1, 14 + bob, 3, 3);   // neck
    sprite(ctx, HEAD, P, cx - 8, bob);
    arm(pose.armN, true);
  }

  // Run cycle: 4 frames per stride, one per 16th note (see RunnerScene._animateJack).
  const RUN_POSES = [
    { bob: 0, near: [40, -20], far: [-34, -80], armN: [-45, -70], armF: [45, -80] },   // near leg reaching
    { bob: 1, near: [4, -6], far: [26, -110], armN: [-10, -85], armF: [12, -85] },      // passing, near foot planted
    { bob: 0, near: [-34, -80], far: [40, -20], armN: [45, -80], armF: [-45, -70] },   // far leg reaching
    { bob: 1, near: [26, -110], far: [4, -6], armN: [12, -85], armF: [-10, -85] },      // passing, far foot planted
  ];
  const STAND_POSE = { bob: 1, near: [4, -4], far: [-4, -2], armN: [-6, 14], armF: [6, 10] };   // idle: win screen, record room, sheet
  const JUMP_POSE = { bob: -2, near: [75, -80], far: [40, -100], armN: [95, -20], armF: [-60, -30] };

  function jackFrame(pose, P) {
    const [c, x] = mk(JACK_W, JACK_H);
    drawJack(x, pose, P);
    outline(c, INK);
    return c;
  }

  /** Slide: leaning back on one hand, legs out front, everything in the bottom 24 px (hitbox 12 world px). */
  function jackSlide(P) {
    const [c, x] = mk(JACK_W, JACK_H);
    const skin = { base: P.s, shade: P.S, rim: mix(P.s, P.r, 0.5) };
    const tee = { base: P.w, shade: P.W, rim: P.r };
    const shorts = { base: '#2a3660', shade: '#1a2240', rim: '#4a5a90' };
    limb(x, 9, 47, 3, 53, 1.7, { base: P.S, shade: P.T, rim: P.s }); disc(x, 3, 54, 1, P.S);   // far arm planted behind
    limb(x, 18, 49, 29, 51, 2.2, { base: P.S, shade: P.T, rim: P.s }); limb(x, 29, 51, 34, 53, 1.9, { base: P.S, shade: P.T, rim: P.s });
    limb(x, 17, 48, 10, 41, 4.6, tee);                                       // torso leaning back
    limb(x, 18, 49, 28, 48, 2.5, skin); limb(x, 28, 48, 34, 50, 2, skin);    // near leg out front
    limb(x, 17, 49, 22, 49, 3.4, shorts);
    disc(x, 34, 50, 1, P.u);
    sprite(x, SHOE_FLAT, P, 32, 49);
    sprite(x, HEAD, P, 1, 30);
    limb(x, 13, 42, 20, 45, 1.7, skin); disc(x, 21, 46, 1, P.s);              // near arm forward
    rect(x, '#1e1720', 18, 44, 2, 2);
    outline(c, INK);
    return c;
  }

  const ENV_RIM = { rooftop: '#ffc27a', nightclub: '#b49cff', prairie: '#ffd9a0', candy: '#ffc0d8', boulevard: '#ff7ad9' };

  /** Jack's frames per world, so his rim light matches that world's sky. Keys: jack_<env>_<0..3|jump|slide>. */
  function buildJack(scene) {
    for (const [env, rim] of Object.entries(ENV_RIM)) {
      const P = jackPal(rim);
      RUN_POSES.forEach((p, i) => addTex(scene, `jack_${env}_${i}`, jackFrame(p, P)));
      addTex(scene, `jack_${env}_jump`, jackFrame(JUMP_POSE, P));
      addTex(scene, `jack_${env}_stand`, jackFrame(STAND_POSE, P));
      addTex(scene, `jack_${env}_slide`, jackSlide(P));
    }
  }

  // ── Wizard (28×42 world) ────────────────────────────────────────────────
  function wizardFrame(step) {
    const [c, x] = mk(56, 84);
    const robe = '#5b2c6f', robeHi = '#7a43a0', robeLo = '#3e1a50', gold = '#f6c35a', goldHi = '#fff0c0';
    // Staff behind the arm: gnarled wood, orb glowing at the top
    rect(x, '#5a3820', 46, 18, 3, 64); rect(x, '#8a5a32', 46, 18, 1, 64);
    rect(x, '#5a3820', 45, 28, 1, 3); rect(x, '#5a3820', 49, 44, 1, 3);
    disc(x, 47, 12, 6, '#7a3fb0'); disc(x, 46, 11, 4, '#b07ae0'); disc(x, 45, 9, 1, '#f0e0ff');
    // Robe: flared, hem swings with the step
    const sw = step ? 2 : -2;
    poly(x, [[17, 44], [37, 44], [44 + sw, 82], [10 + sw, 82]], robe);
    poly(x, [[17, 44], [22, 44], [16 + sw, 82], [10 + sw, 82]], robeHi);
    poly(x, [[33, 44], [37, 44], [44 + sw, 82], [38 + sw, 82]], robeLo);
    rect(x, robeLo, 10 + sw, 80, 35, 2);
    [[20, 66], [32, 72], [24, 76], [36, 58]].forEach(([sx, sy]) => { rect(x, gold, sx + sw / 2, sy, 3, 1); rect(x, gold, sx + 1 + sw / 2, sy - 1, 1, 3); });
    // Rope belt
    rect(x, '#c8a84b', 17, 58, 21, 2); rect(x, '#c8a84b', 30, 60, 2, 7); rect(x, '#a8883b', 30, 66, 2, 1);
    // Feet peeking out
    rect(x, '#2a1a20', 18 - sw, 81, 7, 3); rect(x, '#2a1a20', 30 + sw, 81, 7, 3);
    // Face
    rect(x, '#ffcb9a', 18, 30, 18, 12); rect(x, '#e0a07a', 18, 30, 18, 2);
    rect(x, '#f3ece6', 19, 31, 6, 2); rect(x, '#f3ece6', 29, 31, 6, 2);       // bushy brows
    rect(x, '#3355aa', 22, 34, 2, 2); rect(x, '#3355aa', 31, 34, 2, 2);
    rect(x, '#d09060', 26, 36, 3, 3);                                          // nose
    // Beard: long, layered, down over the belt
    poly(x, [[17, 38], [37, 38], [35, 52], [30, 64], [27, 66], [24, 64], [19, 52]], '#efe8e2');
    poly(x, [[22, 40], [25, 40], [26, 62], [24, 62]], '#cfc6cc');
    poly(x, [[30, 40], [33, 40], [30, 58], [29, 58]], '#cfc6cc');
    rect(x, '#fffaf2', 20, 39, 6, 1);
    // Sleeve reaching to the staff
    poly(x, [[34, 46], [42, 44], [46, 50], [38, 54]], robe); rect(x, robeLo, 38, 53, 7, 1);
    disc(x, 46, 48, 2, '#ffcb9a');
    // Hat: tall cone with a bent tip, gold band
    poly(x, [[12, 30], [44, 30], [40, 26], [16, 26]], '#40406a');
    poly(x, [[18, 27], [38, 27], [31, 6], [28, 4]], '#55558a');
    poly(x, [[18, 27], [24, 27], [29, 5], [28, 4]], '#6d6db0');
    poly(x, [[28, 4], [31, 6], [40, 2], [38, 0]], '#55558a');
    rect(x, gold, 18, 23, 21, 3); rect(x, goldHi, 18, 23, 21, 1); rect(x, '#fff0c0', 27, 22, 3, 5);
    outline(c, INK);
    return c;
  }

  // ── Obstacles ───────────────────────────────────────────────────────────
  // Each sprite declares its hitbox (world px), kept at or under its kind's box
  // in TrackzCore.KINDS (low 18×13, tall 10×25), so what you see is what hits.
  const OBSTACLES = {
    // London rooftops
    vent: { w: 38, h: 26, hw: 17, hh: 12, draw(x) {
      rect(x, '#9a8290', 1, 4, 36, 22); rect(x, '#e0c8cc', 1, 4, 36, 2); rect(x, '#5a4552', 1, 23, 36, 3);
      for (let gy = 8; gy < 22; gy += 2) rect(x, '#5a4552', 4, gy, 17, 1);
      disc(x, 29, 14, 7, '#5a4552'); disc(x, 29, 14, 5, '#b8a0aa'); rect(x, '#5a4552', 23, 13, 13, 2); rect(x, '#5a4552', 28, 8, 2, 13); disc(x, 29, 14, 1, '#e0c8cc');
      rect(x, '#ffc27a', 36, 4, 1, 19); rect(x, '#ffc27a', 1, 4, 1, 1); rect(x, '#3e2e3a', 4, 0, 8, 4); rect(x, '#3e2e3a', 26, 0, 8, 4);
    } },
    skateboard: { w: 38, h: 14, hw: 17, hh: 6, draw(x) {
      rect(x, '#c9463d', 3, 4, 32, 3); rect(x, '#c9463d', 1, 2, 3, 3); rect(x, '#c9463d', 34, 2, 3, 3);
      rect(x, '#ff7a5e', 4, 4, 30, 1); rect(x, '#2a1828', 4, 7, 30, 1);
      rect(x, '#8a8088', 8, 8, 6, 2); rect(x, '#8a8088', 24, 8, 6, 2);
      disc(x, 9, 11, 2, '#efe6dc'); disc(x, 13, 11, 2, '#efe6dc'); disc(x, 25, 11, 2, '#efe6dc'); disc(x, 29, 11, 2, '#efe6dc');
    } },
    chimney: { w: 22, h: 52, hw: 9, hh: 24, draw(x) {
      rect(x, '#c0583e', 2, 12, 18, 40);
      for (let y = 15; y < 52; y += 4) { rect(x, '#8a3a2e', 2, y, 18, 1); rect(x, '#8a3a2e', (y / 4) % 2 ? 8 : 13, y - 3, 1, 3); }
      rect(x, '#ffd98f', 19, 12, 1, 40); rect(x, '#e07a58', 2, 12, 1, 40);
      rect(x, '#7a3a30', 0, 9, 22, 5); rect(x, '#f0a07a', 0, 9, 22, 1);
      rect(x, '#d8704a', 4, 1, 5, 8); rect(x, '#d8704a', 13, 3, 5, 6); rect(x, '#ffc27a', 4, 1, 5, 1); rect(x, '#ffc27a', 13, 3, 5, 1);
      rect(x, '#8a3a2e', 4, 1, 1, 8); rect(x, '#8a3a2e', 13, 3, 1, 6);
    } },
    // Paris after dark
    bistro: { w: 38, h: 26, hw: 16, hh: 12, draw(x) {
      // Café table under a red-and-white check cloth, chair beside it
      rect(x, '#3a2a4a', 13, 9, 2, 14); rect(x, '#3a2a4a', 8, 23, 12, 3); rect(x, '#8a7ad8', 14, 9, 1, 14);
      for (let i = 0; i < 24; i += 4) { rect(x, '#e8304a', 2 + i, 3, 2, 6); rect(x, '#fff1d6', 4 + i, 3, 2, 6); }
      rect(x, '#fff1d6', 2, 3, 24, 1); rect(x, '#a01e30', 2, 8, 24, 1);
      rect(x, '#d8c6a0', 6, 0, 4, 3); rect(x, '#ffd76b', 18, 0, 2, 3); rect(x, '#fff0c0', 18, 0, 2, 1);
      rect(x, '#5a4a7a', 27, 6, 2, 20); rect(x, '#5a4a7a', 35, 12, 2, 14); rect(x, '#5a4a7a', 27, 12, 10, 2); rect(x, '#5a4a7a', 27, 6, 6, 1);
      rect(x, '#b49cff', 28, 12, 9, 1); rect(x, '#b49cff', 27, 6, 1, 6);
    } },
    crate: { w: 34, h: 26, hw: 15, hh: 12, draw(x) {
      for (let i = 0; i < 6; i++) { rect(x, ['#1e1720', '#3d2a5a', '#1e1720', '#5a3aa0', '#1e1720', '#2a2236'][i], 4 + i * 4, 1 + (i % 2), 4, 12); }
      disc(x, 12, 4, 2, '#ffd76b'); disc(x, 24, 5, 2, '#ff6fb0');
      rect(x, '#8a5a32', 1, 10, 32, 16); rect(x, '#b07a44', 1, 10, 32, 2); rect(x, '#5a3820', 1, 24, 32, 2);
      rect(x, '#5a3820', 1, 16, 32, 1); rect(x, '#2a1820', 13, 14, 8, 4);
    } },
    speaker: { w: 22, h: 52, hw: 9, hh: 24, draw(x) {
      rect(x, '#16121f', 1, 0, 20, 52); rect(x, '#3d3046', 1, 0, 20, 1); rect(x, '#3d3046', 1, 26, 20, 1);
      [[11, 12, 7], [11, 38, 7]].forEach(([cx, cy, r]) => { disc(x, cx, cy, r, '#2a2236'); disc(x, cx, cy, r - 2, '#0e0c16'); disc(x, cx, cy, 2, '#3d3046'); });
      rect(x, '#4ad8ff', 3, 2, 2, 2); rect(x, '#4ad8ff', 3, 28, 2, 2); rect(x, '#b49cff', 20, 0, 1, 52);
      rect(x, '#ffd76b', 7, 23, 8, 1);
    } },
    // Kansas phone lines
    haybale: { w: 38, h: 28, hw: 17, hh: 13, draw(x) {
      rect(x, '#c8a84b', 1, 3, 36, 25); rect(x, '#e8cc6a', 1, 3, 36, 3); rect(x, '#a07830', 1, 25, 36, 3);
      const R = PX.rng(4);
      for (let i = 0; i < 40; i++) rect(x, R() < 0.5 ? '#b8983b' : '#f0d880', 2 + R() * 33, 6 + R() * 18, 3, 1);
      rect(x, '#7a5a28', 1, 10, 36, 1); rect(x, '#7a5a28', 1, 19, 36, 1);
      for (let i = 0; i < 9; i++) rect(x, '#f0d880', 3 + i * 4, 1 + (i % 2), 1, 3);
      rect(x, '#ffd9a0', 36, 3, 1, 22);
    } },
    tumbleweed: { w: 28, h: 28, hw: 13, hh: 13, round: true, draw(x) {
      const R = PX.rng(9);
      for (let i = 0; i < 70; i++) {
        const a = R() * Math.PI * 2, r = 4 + R() * 9, l = 3 + R() * 5;
        const x0 = 14 + Math.cos(a) * r, y0 = 14 + Math.sin(a) * r;
        for (let k = 0; k < l; k++) rect(x, i % 3 ? '#a0896a' : '#7a6348', x0 + Math.cos(a + 1.6) * k, y0 + Math.sin(a + 1.6) * k, 1, 1);
      }
      disc(x, 14, 14, 3, '#7a6348');
    } },
    pump: { w: 22, h: 52, hw: 9, hh: 24, draw(x) {
      rect(x, '#b8302a', 2, 8, 18, 40); rect(x, '#e05a48', 2, 8, 3, 40); rect(x, '#7a1e1a', 17, 8, 3, 40);
      disc(x, 11, 6, 7, '#efe6dc'); disc(x, 11, 6, 5, '#ffd9a0'); rect(x, '#b8302a', 8, 5, 7, 2);
      rect(x, '#2a1820', 6, 16, 10, 8); rect(x, '#ffd9a0', 7, 17, 8, 2); rect(x, '#efe6dc', 7, 20, 3, 1); rect(x, '#efe6dc', 11, 20, 3, 1);
      rect(x, '#2a1820', 0, 48, 22, 4); rect(x, '#1e1720', 20, 26, 2, 12); rect(x, '#1e1720', 19, 36, 3, 4);
    } },
    // Brooklyn in pink rain
    hydrant: { w: 26, h: 28, hw: 10, hh: 13, draw(x) {
      rect(x, '#c8304a', 6, 6, 14, 20); rect(x, '#ff6a8a', 6, 6, 3, 20); rect(x, '#8a1a30', 17, 6, 3, 20);
      disc(x, 13, 6, 6, '#c8304a'); rect(x, '#ff6a8a', 9, 1, 5, 2); rect(x, '#8a1a30', 11, 0, 4, 1);
      rect(x, '#c8304a', 1, 11, 24, 6); rect(x, '#ff6a8a', 1, 11, 24, 1); rect(x, '#8a1a30', 1, 16, 24, 1);
      rect(x, '#efe6dc', 11, 12, 4, 4); rect(x, '#8a1a30', 4, 24, 18, 4); rect(x, '#ffc0d8', 19, 6, 1, 18);
    } },
    bags: { w: 38, h: 26, hw: 16, hh: 11, draw(x) {
      [[10, 16, 9, '#5a3a6a'], [27, 15, 10, '#4a2a5a'], [19, 9, 8, '#6a4a7a']].forEach(([cx, cy, r, c]) => {
        disc(x, cx, cy, r, c); disc(x, cx - 3, cy - 4, Math.max(1, r - 6), '#ffc0d8');
      });
      rect(x, '#2a1a30', 0, 24, 38, 2); rect(x, '#3a2240', 17, 0, 4, 3); rect(x, '#ffc0d8', 36, 12, 1, 9);
    } },
    candycane: { w: 20, h: 52, hw: 8, hh: 24, draw(x) {
      rect(x, '#f3ece6', 4, 6, 12, 44);
      for (let y = 6; y < 50; y += 8) poly(x, [[4, y], [16, y - 5], [16, y], [4, y + 5]], '#e8406a');
      disc(x, 10, 6, 6, '#f3ece6'); rect(x, '#e8406a', 5, 2, 10, 3);
      rect(x, '#ffc0d8', 15, 6, 1, 44); rect(x, '#b8a8b0', 4, 6, 2, 44); rect(x, '#3d3046', 2, 48, 16, 4);
    } },
    meter: { w: 20, h: 52, hw: 7, hh: 24, draw(x) {
      rect(x, '#3d3046', 8, 18, 4, 30); rect(x, '#6a5a78', 8, 18, 1, 30);
      rect(x, '#5a4a68', 2, 2, 16, 18); rect(x, '#8a7a98', 2, 2, 16, 2); rect(x, '#8a7a98', 10, 2, 1, 1);
      rect(x, '#fff1d6', 5, 6, 10, 6); rect(x, '#e8406a', 6, 9, 5, 2); rect(x, '#2a1820', 13, 14, 2, 4);
      rect(x, '#ffc0d8', 17, 2, 1, 18); rect(x, '#2a1820', 4, 48, 12, 4);
    } },
    // Sunset Strip at night
    cone: { w: 28, h: 28, hw: 12, hh: 13, draw(x) {
      poly(x, [[11, 0], [17, 0], [23, 24], [5, 24]], '#ff6a1a');
      poly(x, [[11, 0], [13, 0], [9, 24], [5, 24]], '#ffa05a');
      poly(x, [[16, 0], [17, 0], [23, 24], [20, 24]], '#b8400e');
      poly(x, [[8, 9], [20, 9], [21, 14], [7, 14]], '#f3ece6');
      rect(x, '#2a1820', 1, 24, 26, 4); rect(x, '#5a3a3a', 1, 24, 26, 1);
    } },
    barrier: { w: 38, h: 26, hw: 17, hh: 12, draw(x) {
      rect(x, '#2a1820', 4, 10, 3, 16); rect(x, '#2a1820', 31, 10, 3, 16);
      rect(x, '#f3ece6', 1, 2, 36, 9);
      for (let i = -2; i < 9; i++) poly(x, [[1 + i * 6, 11], [5 + i * 6, 11], [10 + i * 6, 2], [6 + i * 6, 2]], '#ff6a1a');
      rect(x, '#2a1820', 0, 0, 38, 2); rect(x, '#2a1820', 0, 11, 38, 1);
      disc(x, 4, 0, 2, '#ffd76b'); disc(x, 34, 0, 2, '#ffd76b');
    } },
    sign: { w: 22, h: 52, hw: 8, hh: 24, draw(x) {
      rect(x, '#2a2236', 10, 14, 3, 38); rect(x, '#4a3e5a', 10, 14, 1, 38);
      rect(x, '#16121f', 0, 0, 22, 16); rect(x, '#ff44cc', 1, 1, 20, 1); rect(x, '#ff44cc', 1, 14, 20, 1);
      rect(x, '#ff44cc', 1, 1, 1, 14); rect(x, '#ff44cc', 20, 1, 1, 14);
      PX.drawText(x, 'NO', 6, 2, { size: 1, color: '#00eeff' }); PX.drawText(x, 'STOP', 1, 8, { size: 1, color: '#ffd76b' });
      rect(x, '#2a1820', 6, 48, 11, 4);
    } },
  };

  /** Which sprites each world uses for each kind (hitboxes come from TrackzCore.KINDS, capped by each sprite's own box). */
  const KIND_ART = {
    rooftop:   { low: ['vent', 'skateboard'], tall: ['chimney'] },
    nightclub: { low: ['bistro', 'crate'],    tall: ['speaker'] },
    prairie:   { low: ['haybale', 'tumbleweed'], tall: ['pump'] },
    candy:     { low: ['hydrant', 'bags'],    tall: ['candycane', 'meter'] },
    boulevard: { low: ['cone', 'barrier'],    tall: ['sign'] },
  };

  // ── Slide banners: hang from above, bottom edge 16 world px up ─────────────
  const BANNER = {
    rooftop:   { cloth: '#d4513f', hi: '#f08a4b', lo: '#93345a', mark: '#ffd98f', hang: '#24131f', word: 'DUCK' },
    nightclub: { cloth: '#3a2a7a', hi: '#6f56c9', lo: '#1e1440', mark: '#4ad8ff', hang: '#a8a0c0', word: 'DISCO' },
    prairie:   { cloth: '#b8904a', hi: '#e0c070', lo: '#7a5a28', mark: '#5a3820', hang: '#5a3820', word: 'LOW' },
    candy:     { cloth: '#e8406a', hi: '#ff8ab0', lo: '#a01e48', mark: '#fff1d6', hang: '#3d3046', word: 'DUCK' },
    boulevard: { cloth: '#16121f', hi: '#ff44cc', lo: '#0a0810', mark: '#ff44cc', hang: '#2a2236', word: 'DUCK' },
  };

  function bannerTex(env, w, h, top) {
    const b = BANNER[env], W = w * 2, H = h * 2, T = top * 2;
    const [c, x] = mk(W, T + H);
    rect(x, b.hang, 5, 0, 2, T + 4); rect(x, b.hang, W - 7, 0, 2, T + 4);   // ropes/chains to the sky
    if (env === 'nightclub') for (let y = 0; y < T; y += 4) { rect(x, '#d8d0ff', 5, y, 2, 2); rect(x, '#d8d0ff', W - 7, y, 2, 2); }
    rect(x, b.hang, 2, T, W - 4, 4);                                            // batten
    rect(x, b.cloth, 2, T + 4, W - 4, H - 10);
    rect(x, b.hi, 2, T + 4, 3, H - 10); rect(x, b.lo, W - 5, T + 4, 3, H - 10);
    // Fringe / scalloped hem
    for (let i = 0; i < W - 4; i += 6) { rect(x, b.cloth, 2 + i, T + H - 6, 5, 3); rect(x, b.cloth, 3 + i, T + H - 3, 3, 2); }
    rect(x, b.lo, 2, T + H - 7, W - 4, 1);
    if (env === 'candy') for (let y = T + 8; y < T + H - 8; y += 10) rect(x, '#fff1d6', 2, y, W - 4, 3);
    if (env === 'boulevard') { rect(x, b.hi, 2, T + 4, W - 4, 1); rect(x, b.hi, 2, T + H - 8, W - 4, 1); rect(x, b.hi, W - 3, T + 4, 1, H - 11); }
    // Down chevrons: the "slide" cue, same in every world
    for (let k = 0; k < 3; k++) {
      const cy = T + 34 + k * 22;
      poly(x, [[W / 2 - 12, cy], [W / 2 - 6, cy], [W / 2, cy + 6], [W / 2 + 6, cy], [W / 2 + 12, cy], [W / 2, cy + 12]], b.mark);
    }
    const word = b.word, ww = PX.lineWidth(word, { size: 1 });
    PX.drawText(x, word, Math.round((W - ww) / 2), T + 14, { size: 1, color: b.mark });
    outline(c, INK);
    return c;
  }

  // ── Misc: hearts, flagpole, door, background car, sparkle ───────────────
  const HEART = ['.HH.HH.', 'HhhHhhH', 'HhhhhhH', '.HhhhH.', '..HhH..', '...H...'];

  function buildMisc(scene) {
    // The 7×6 heart drawn at 2× for crisp edges, then shading and a glint
    const heart = (key, fill, detail) => {
      const [hc, hx] = mk(16, 14);
      HEART.forEach((row, ry) => [...row].forEach((p, rx) => { if (p !== '.') rect(hx, fill, 1 + rx * 2, 1 + ry * 2, 2, 2); }));
      detail(hx);
      outline(hc, '#2a120c'); addTex(scene, key, hc);
    };
    heart('heart', '#ff5a4e', h => { rect(h, '#b8303a', 9, 9, 4, 2); rect(h, '#b8303a', 7, 11, 2, 2); rect(h, '#ffc0b0', 3, 3, 2, 2); rect(h, '#fff1d6', 3, 3, 1, 1); });
    heart('heart_empty', '#4a2352', h => rect(h, '#5d2a58', 3, 3, 2, 2));

    let c, x;
    // Flagpole (18 × FLAGPOLE_H world): gold ball, coral + gold pennant, origin bottom-centre
    const PH = FLAGPOLE_H * 2;
    [c, x] = mk(48, PH);
    rect(x, '#8a7a88', 16, 16, 5, PH - 22); rect(x, '#efe6dc', 16, 16, 1, PH - 22); rect(x, '#5a4a58', 20, 16, 1, PH - 22);
    disc(x, 18, 9, 8, '#f6c35a'); disc(x, 16, 7, 3, '#fff0c0'); disc(x, 20, 12, 3, '#c98a2a');
    poly(x, [[21, 22], [46, 30], [21, 46]], '#ff5a4e'); poly(x, [[21, 22], [46, 30], [21, 30]], '#ff9a7a');
    poly(x, [[21, 34], [32, 34], [21, 40]], '#f6c35a');
    rect(x, '#5a3a3a', 10, PH - 6, 17, 6); rect(x, '#8a5a5a', 10, PH - 6, 17, 1);
    outline(c, INK); addTex(scene, 'flagpole', c);

    // Door (20×30 world): arched, warm light leaking round the frame
    [c, x] = mk(40, 60);
    rect(x, '#3a2016', 0, 6, 40, 54); disc(x, 20, 10, 10, '#3a2016');
    rect(x, '#6b3a1f', 4, 10, 32, 50); disc(x, 20, 12, 8, '#6b3a1f');
    rect(x, '#8b5a2b', 6, 12, 12, 20); rect(x, '#8b5a2b', 22, 12, 12, 20); rect(x, '#8b5a2b', 6, 36, 12, 20); rect(x, '#8b5a2b', 22, 36, 12, 20);
    rect(x, '#a8743a', 6, 12, 12, 1); rect(x, '#a8743a', 22, 12, 12, 1); rect(x, '#a8743a', 6, 36, 12, 1); rect(x, '#a8743a', 22, 36, 12, 1);
    disc(x, 30, 34, 2, '#f6c35a'); rect(x, '#ffd98f', 2, 8, 2, 52); rect(x, '#ffd98f', 36, 8, 2, 52);
    outline(c, INK); addTex(scene, 'door', c);

    // Background car (30×11 world) for the Strip
    [c, x] = mk(60, 22);
    poly(x, [[2, 10], [14, 9], [20, 2], [40, 2], [48, 9], [58, 11], [58, 18], [2, 18]], '#2a2236');
    poly(x, [[22, 4], [30, 4], [30, 9], [17, 9]], '#5a4a8a'); poly(x, [[33, 4], [39, 4], [45, 9], [33, 9]], '#5a4a8a');
    rect(x, '#ff7ad9', 4, 10, 52, 1); disc(x, 14, 18, 4, '#0e0c16'); disc(x, 46, 18, 4, '#0e0c16'); disc(x, 14, 18, 1, '#8a7a98'); disc(x, 46, 18, 1, '#8a7a98');
    rect(x, '#fff0c0', 55, 12, 3, 3); rect(x, '#ff4458', 2, 12, 3, 3);
    addTex(scene, 'bgcar', c);

    // Sparkle for the wizard's magic
    [c, x] = mk(10, 10);
    rect(x, '#f6c35a', 4, 0, 2, 10); rect(x, '#f6c35a', 0, 4, 10, 2); rect(x, '#fff0c0', 4, 4, 2, 2);
    addTex(scene, 'spark', c);
  }

  function buildAll(scene) {
    buildJack(scene);
    addTex(scene, 'wizard', wizardFrame(0));
    addTex(scene, 'wizard_1', wizardFrame(1));
    for (const [name, o] of Object.entries(OBSTACLES)) {
      const [c, x] = mk(o.w, o.h); o.draw(x); outline(c, INK); addTex(scene, `obs_${name}`, c);
    }
    const k = TrackzCore.KINDS.over;
    for (const env of Object.keys(BANNER)) addTex(scene, `over_${env}`, bannerTex(env, k.w, k.h, GROUND_Y - k.bottom - k.h));
    buildMisc(scene);
  }

  root.SPRITES = { buildAll, OBSTACLES, KIND_ART };
})(window);
