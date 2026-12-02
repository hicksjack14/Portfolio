// ── Trackz rhythm core ─────────────────────────────────────────────────────
// Pure logic shared by the game (browser global `TrackzCore`) and the tests
// (`require('../src/chart.js')`): tuning, jump/slide physics, obstacle charts
// built from a song's beat map, timing judgments and scoring. No Phaser here.

(function (root) {
  /** Every gameplay number lives here (data-driven, one place to tune). */
  const TUNING = {
    runSpeed: 180,          // px/s; Jack's x = runSpeed × song time, so he can't drift off the beat
    remixSpeed: 205,        // px/s in Remix
    gravity: 1500,          // px/s²
    jumpSpeed: 460,         // px/s upward at takeoff (full hold ≈ 70 px high, 0.61 s in the air)
    jumpCut: 0.6,           // releasing jump while rising multiplies upward speed by this (short hop)
    fastFall: 620,          // px/s downward when Down is pressed in the air
    slideMin: 0.4,          // s; a slide lasts while Down is held, at least this long
    slideMax: 1.2,          // s
    jumpBuffer: 0.12,       // s; a jump pressed this soon before landing still fires on landing
    step: 1 / 120,          // s; fixed physics step (same in game and tests)
    perfect: 0.06,          // s from the beat
    good: 0.12,             // s from the beat (every kind clears from anywhere inside this; see tests)
    judgeReach: 0.25,       // s; presses further than this from the beat don't count (under half the tightest gap, so a late press can't land on the next obstacle)
    leadIn: 4.0,            // s of song before the first obstacle
    endClearBars: 2,        // bars kept empty before the flag
    flagLead: 0.3,          // s after the end point that Jack reaches the flag
    latency: 0,             // s; added to the audio clock (calibration knob)
    points: { perfect: 300, good: 150, ok: 50 },
    comboStep: 10,          // every 10 clean clears adds +0.5×
    comboMax: 4,            // multiplier cap
    flagHeightPoints: 5,    // points per px of flag-catch height
    jackBox: { w: 14, stand: 26, slide: 12 },   // Jack's hitbox (px)
    lives: 3,
    invincible: 1.0,        // s of flashing after a hit
    introLead: 1.6,         // s before a new move's first obstacle that its tip appears
    holds: { low: 0.14, tall: 0.32, over: 0.5 },  // how long the intended press is held (s)
    chart: {
      lowOnly: 4, noSlides: 8,                // first N obstacles are low; slides join after N
      mid: { low: 0.6 },                       // kind odds before slides join
      full: { low: 0.5, tall: 0.75 },          // cumulative kind odds once everything is in
      quiet: 0.3, loud: 0.7,                   // bar-loudness quantiles for the density tiers
      slowBeat: 0.72,                          // s per beat above which spacing tightens
      feasibleSpread: 0.9,                     // fraction of the Good window the builder checks
    },
  };

  /** Play modes. Remix unlocks per song after a win. */
  const MODES = {
    normal: { speed: TUNING.runSpeed, tierBonus: 0, suffix: '', label: '' },
    remix:  { speed: TUNING.remixSpeed, tierBonus: 1, suffix: '_remix', label: ' (REMIX)' },
  };
  const modeOf = m => MODES[m] || MODES.normal;

  /** Obstacle classes. `h` is the hitbox height above the ground; `over`
   *  floats with its bottom at `bottom` px, so only a slide gets under it. */
  const KINDS = {
    low:  { h: 13, w: 18, action: 'jump',  lead: 0.26 },  // lead = s after the beat when Jack is centred on it
    tall: { h: 25, w: 10, action: 'jump',  lead: 0.31 },
    over: { bottom: 16, h: 60, w: 26, action: 'slide', lead: 0.25 },
  };

  // ── Physics ───────────────────────────────────────────────────────────────
  /** Fresh vertical state: height above ground (up = +), vertical speed. */
  function newBody() { return { h: 0, v: 0, grounded: true, cut: false, slideT: 0, buffer: -1 }; }

  /** Start a jump. Returns false when airborne (the press is buffered instead). */
  function jump(b, T) {
    if (!b.grounded) { b.buffer = T.jumpBuffer; return false; }
    b.v = T.jumpSpeed; b.grounded = false; b.cut = false; b.slideT = 0;
    return true;
  }

  /** Advance one fixed step. `held` = jump key down, `down` = slide key down. */
  function stepBody(b, T, held, down) {
    const dt = T.step;
    if (b.grounded) {
      if (b.slideT > 0) b.slideT = (down || b.slideT < T.slideMin) && b.slideT < T.slideMax ? b.slideT + dt : 0;
      return false;
    }
    if (!held && b.v > 0 && !b.cut) { b.v *= T.jumpCut; b.cut = true; }
    if (down && b.v > -T.fastFall) b.v = -T.fastFall;
    b.v -= T.gravity * dt;
    b.h += b.v * dt;
    if (b.buffer > 0) b.buffer -= dt;
    if (b.h <= 0) {
      b.h = 0; b.v = 0; b.grounded = true;
      if (down) b.slideT = dt;                         // fast-fall straight into a slide
      if (b.buffer > 0) { b.buffer = -1; jump(b, T); return true; }   // buffered jump fires now
    }
    return false;
  }

  /** Start a slide (ground only). */
  function slide(b) { if (b.grounded && b.slideT === 0) { b.slideT = 1e-6; return true; } return false; }

  /** Jack's hitbox top (px above ground) in his current pose. */
  function jackTop(b, T) { return b.h + (b.slideT > 0 && b.grounded ? T.jackBox.slide : T.jackBox.stand); }

  /**
   * The one hit test (game and tests both use it). `jackX` is Jack's x in
   * chart space (speed × time). An obstacle may carry a smaller box (`hw`/`hh`,
   * from its sprite); it never gets a bigger one than its kind.
   */
  function hitsObstacle(b, o, jackX, speed, T) {
    const k = KINDS[o.kind];
    if (Math.abs(jackX - obstacleX(o, speed)) >= (Math.min(o.hw ?? k.w, k.w) + T.jackBox.w) / 2) return false;
    if (o.kind === 'over') return jackTop(b, T) > k.bottom && b.h < k.bottom + k.h;
    return b.h < Math.min(o.hh ?? k.h, k.h);
  }

  // ── Charts ────────────────────────────────────────────────────────────────
  function hashSeed(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /** World x of an obstacle's centre. Jack's x is speed × song time; `lead`
   *  shifts it so pressing exactly on the beat puts Jack over/under it. */
  function obstacleX(o, speed) { return speed * (o.time + KINDS[o.kind].lead); }

  /** The intended input for an obstacle: tap-hop lows, full-jump talls, slide overs. */
  function actionPlan(o, offset = 0, T = TUNING) {
    return { type: KINDS[o.kind].action, at: o.time + offset, hold: T.holds[o.kind] };
  }

  /**
   * Replay inputs against obstacles with the real physics.
   * @returns {Set<number>} indexes of obstacles Jack ran into (stops at the first if `firstOnly`)
   */
  function simulate(obstacles, speed, plans, T, t0, t1, firstOnly = false) {
    const b = newBody(), hits = new Set();
    const ev = plans.slice().sort((p, q) => p.at - q.at);
    let ei = 0;
    for (let t = t0; t < t1; t += T.step) {
      while (ei < ev.length && ev[ei].at <= t) { const p = ev[ei++]; if (p.type === 'jump') jump(b, T); else slide(b); }
      const held = ev.some(p => p.type === 'jump' && t >= p.at && t < p.at + p.hold);
      const down = ev.some(p => p.type === 'slide' && t >= p.at && t < p.at + p.hold);
      stepBody(b, T, held, down);
      const x = speed * (t + T.step);
      for (let i = 0; i < obstacles.length; i++) {
        if (hitsObstacle(b, obstacles[i], x, speed, T)) { hits.add(i); if (firstOnly) return hits; }
      }
    }
    return hits;
  }

  /** Can a player pressing anywhere inside the Good window clear `prev` then `o`? */
  function feasible(prev, o, speed, T) {
    const s = T.chart.feasibleSpread * T.good, offs = [-s, 0, s];
    for (const a of prev ? offs : [0]) for (const c of offs) {
      const obs = prev ? [prev, o] : [o];
      const plans = (prev ? [actionPlan(prev, a, T)] : []).concat([actionPlan(o, c, T)]);
      if (simulate(obs, speed, plans, T, (prev || o).time - 0.3, o.time + 0.8, true).size) return false;
    }
    return true;
  }

  /**
   * Build the obstacle chart for one song.
   * Density follows each bar's loudness (barEnergy 0..1): quiet bars get one
   * obstacle every other bar, mid bars one per bar, loud bars two (beats 1 and 3).
   * Remix bumps every bar up a tier (the loudest get all four beats) and runs faster.
   * Each obstacle is kept only if it's clearable from anywhere in the Good window
   * after the one before it (checked with the real physics). Same song + mode
   * always gives the same chart, so runs can be learned.
   * @returns {{time:number, beat:number, kind:string, variant:number, intro?:string}[]}
   */
  function buildChart(map, key, mode = 'normal', T = TUNING) {
    const rnd = mulberry(hashSeed(key + ':' + mode));
    const C = T.chart, speed = modeOf(mode).speed;
    const beats = map.beats, cands = [];
    const beatLen = 60 / map.bpm;
    const lastTime = map.endTime - T.endClearBars * 4 * beatLen;
    // Tiers are ranked within this song's run (quietest 30% / middle / loudest 30%),
    // so a slow-building song still gets its own quiet and loud stretches.
    const runBars = map.barEnergy.filter((_, b) => { const t = beats[map.downbeat + 4 * b]; return t >= T.leadIn && t <= lastTime; });
    const sorted = runBars.slice().sort((a, b) => a - b);
    const qLo = sorted[Math.floor(sorted.length * C.quiet)] ?? 0.35, qHi = sorted[Math.floor(sorted.length * C.loud)] ?? 0.7;
    const slow = beatLen > C.slowBeat;   // slow tempos get half-bar spacing so runs don't go sparse
    let bar = 0;
    for (let i = map.downbeat; i < beats.length; i += 4, bar++) {
      const e = map.barEnergy[Math.min(bar, map.barEnergy.length - 1)] ?? 0.5;
      const tier = (e < qLo ? 0 : e < qHi ? 1 : 2) + modeOf(mode).tierBonus + (slow ? 1 : 0);
      const slots = tier === 0 ? (bar % 2 === 0 ? [0] : []) : tier === 1 ? [0] : tier === 2 ? [0, 2] : [0, 1, 2, 3];
      for (const s of slots) {
        const time = beats[i + s];
        if (time != null && time >= T.leadIn && time <= lastTime) cands.push({ time, beat: i + s, kind: 'low', variant: Math.floor(rnd() * 3) });
      }
    }
    // Low hops first, then tall jumps join, then slides.
    const chart = [];
    for (const c of cands) {
      const r = rnd(), n = chart.length;
      c.kind = n >= C.noSlides ? (r < C.full.low ? 'low' : r < C.full.tall ? 'tall' : 'over')
        : n >= C.lowOnly ? (r < C.mid.low ? 'low' : 'tall') : 'low';
      const prev = chart[n - 1];
      if (!feasible(prev, c, speed, T)) {
        if (c.kind === 'low') continue;
        c.kind = 'low';
        if (!feasible(prev, c, speed, T)) continue;
      }
      chart.push(c);
    }
    // Teach each new move the first time it shows up.
    const seen = {};
    for (const o of chart) if (!seen[o.kind]) { seen[o.kind] = true; o.intro = { tall: 'HOLD JUMP TO GO HIGHER', over: 'DOWN TO SLIDE' }[o.kind]; }
    return chart;
  }

  // ── Judging + score ───────────────────────────────────────────────────────
  /** Grade a cleared obstacle from the press closest to its beat (null = no press near it). */
  function judge(pressTime, beatTime, T = TUNING) {
    if (pressTime == null) return 'ok';
    const d = Math.abs(pressTime - beatTime);
    return d <= T.perfect ? 'perfect' : d <= T.good ? 'good' : 'ok';
  }

  /** Score multiplier for the current combo. */
  function multiplier(combo, T = TUNING) { return Math.min(T.comboMax, 1 + Math.floor(combo / T.comboStep) * 0.5); }

  /** Apply one cleared obstacle to a run's stats; returns the points earned. */
  function scoreClear(stats, grade, T = TUNING) {
    stats[grade]++;
    stats.combo = grade === 'ok' ? 0 : stats.combo + 1;
    stats.maxCombo = Math.max(stats.maxCombo, stats.combo);
    const pts = Math.round(T.points[grade] * multiplier(stats.combo, T));
    stats.score += pts;
    return pts;
  }

  function scoreHit(stats) { stats.hits++; stats.combo = 0; }

  function newStats() { return { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, ok: 0, hits: 0 }; }

  /** Accuracy 0..1 over every obstacle met (hits count as zero). */
  function accuracy(s) {
    const total = s.perfect + s.good + s.ok + s.hits;
    return total ? (s.perfect + 0.6 * s.good + 0.2 * s.ok) / total : 0;
  }

  /** Letter grade for a finished run. */
  function letter(s) {
    const a = accuracy(s);
    if (a >= 0.95 && s.hits === 0) return 'S';
    return a >= 0.85 ? 'A' : a >= 0.7 ? 'B' : 'C';
  }

  const api = { TUNING, KINDS, MODES, modeOf, newBody, jump, slide, stepBody, hitsObstacle, buildChart, obstacleX, judge, multiplier, scoreClear, scoreHit, newStats, accuracy, letter, actionPlan, simulate };
  if (typeof module !== 'undefined') module.exports = api; else root.TrackzCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
