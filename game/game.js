// ── Constants ──────────────────────────────────────────────────────────────
// World space stays 480×270 (physics, charts and tests use it). The canvas is
// 960×540 and every camera is zoomed 2× (PixelCamPlugin), so art drawn at 2× shows
// every one of its pixels: the "64-bit" fine grid.
const GAME_W = 480, GAME_H = 270;
const GROUND_Y = 230;
const JACK_GROUND_Y = GROUND_Y - 14; // sprite is 28 tall, center-origin → feet on ground line
const FLAGPOLE_H = 190; // huge Mario-style pole — reaches from near the top of the sky down to the ground
const HALF = 1 / PX.ART;  // scale for any 2× texture

// ── Volume (persisted master volume, applied to Phaser's global SoundManager) ──
function getVolume() {
  const v = parseFloat(store.get('game_volume'));
  return isNaN(v) ? 0.75 : v;
}
function setVolume(v) {
  store.set('game_volume', v);
}

// ── Song Config ────────────────────────────────────────────────────────────
// env picks the world (art/worlds.js) and the obstacle set (SPRITES.KIND_ART).
const SONGS = [
  { idx: 0, label: 'BAKAR', sublabel: 'ALIVE', audioKey: 'bakar', audioFile: 'assets/audio/bakar-alive.mp3',
    env: 'rooftop', accent: '#f6c35a', albumColor: 0xFF6B35 },
  { idx: 1, label: 'DAFT PUNK', sublabel: 'LOSE YOURSELF TO DANCE', audioKey: 'daftpunk', audioFile: 'assets/audio/daft-punk-lose-yourself-to-dance.mp3',
    env: 'nightclub', accent: '#b49cff', albumColor: 0xFFD700 },
  { idx: 2, label: 'GLEN CAMPBELL', sublabel: 'WICHITA LINEMAN', audioKey: 'glen', audioFile: 'assets/audio/glen-campbell-wichita-lineman.mp3',
    env: 'prairie', accent: '#ffd08a', albumColor: 0xDAA520 },
  { idx: 3, label: 'SOUL FOR REAL', sublabel: 'CANDY RAIN', audioKey: 'soulforreal', audioFile: 'assets/audio/soul-for-real-candy-rain.mp3',
    env: 'candy', accent: '#ff8ab0', albumColor: 0xDA70D6 },
  { idx: 4, label: 'TRAVIS SCOTT', sublabel: 'HELL OF A NIGHT', audioKey: 'travis', audioFile: 'assets/audio/travis-scott-hell-of-a-night.mp3',
    env: 'boulevard', accent: '#ff44cc', albumColor: 0x6A0DAD,
    secret: true },  // hidden until the player beats any run
];

const JUDGE_STYLE = { perfect: ['PERFECT', PAL.gold], good: ['GOOD', PAL.mint], ok: ['OK', PAL.mute] };
const GRADE_RANK = { S: 4, A: 3, B: 2, C: 1 };
const RUN_X0 = 70;   // Jack's world x at song time 0
const CHART_CACHE = {};   // song:mode -> chart (deterministic, so retries reuse it)
const bestKey = (idx, mode) => `hs_${idx}${TrackzCore.modeOf(mode).suffix}`;
const gradeKey = (idx, mode) => `grade_${idx}${TrackzCore.modeOf(mode).suffix}`;

/** Tell a parent page (the Basement arcade cabinet) how the run went. */
function postScore(score) {
  try { if (window.parent && window.parent !== window) window.parent.postMessage({ game: 'trackz', score }, '*'); } catch { /* no parent */ }
}

/** m:ss for a number of seconds. */
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** A world as a still backdrop (win/death screens), darkened by `shade`. */
function worldBackdrop(scene, env, scroll, shade = 0) {
  WORLDS.mount(scene, env, { only: ['sky', 'clouds', 'far', 'mid', 'play'] }).update(scroll, 0);
  if (shade) scene.add.rectangle(0, 0, GAME_W, GAME_H, hexNum(PAL.plum), shade).setOrigin(0).setDepth(5);
}

// ── BootScene ──────────────────────────────────────────────────────────────
class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  preload() {
    // Loading bar: the MP3s are ~30 MB, so show progress instead of a black screen
    this.add.rectangle(0, 0, GAME_W, GAME_H, hexNum(PAL.plum)).setOrigin(0);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, 204, 8, hexNum(PAL.ink));
    const bar = this.add.rectangle(GAME_W / 2 - 100, GAME_H / 2, 1, 4, hexNum(PAL.gold)).setOrigin(0, 0.5);
    ptext(this, GAME_W / 2, GAME_H / 2 + 14, 'LOADING TRACKS', TXT.small);
    this.load.on('progress', p => { bar.width = Math.max(1, Math.floor(200 * p)); });
    SONGS.forEach(s => this.load.audio(s.audioKey, s.audioFile));
  }

  create() {
    this.sound.volume = getVolume();
    SPRITES.buildAll(this);
    ROOMS.buildAll(this);
    // Paint every world now, behind the full loading bar, so menus and runs never hitch
    SONGS.forEach(s => { WORLDS.ensure(this, s.env); WORLDS.postcard(this, s.env); });
    this.scene.start('CinematicScene');
  }
}

// ── Title: Jack's room at golden hour, then zoom into the monitor ─────────
class CinematicScene extends Phaser.Scene {
  constructor() { super('CinematicScene'); }

  create() {
    this.add.art(0, 0, 'room_title').setOrigin(0);
    // Title sits in the open wall space between the posters
    const t = ptext(this, 266, 22, 'TRACKZ', { ...TXT.title, size: 5 });
    ptext(this, 266, 42, 'A JACK HICKS GAME', { size: 1, color: PAL.cream, outline: PAL.ink });
    this.tweens.add({ targets: t, y: 20, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this._addPlayPrompt();
  }

  _addPlayPrompt() {
    const y = GAME_H - 16;
    panel(this, GAME_W / 2 - 58, y - 9, 116, 18, { fill: PAL.plum2 });
    const p = ptext(this, GAME_W / 2, y, '▶ PRESS ENTER', { size: 2, color: PAL.gold });
    this.tweens.add({ targets: p, alpha: 0.55, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const hit = this.add.zone(GAME_W / 2, y, 116, 18).setInteractive();
    const go = () => { if (this._zooming) return; this._zooming = true; this._doZoom(); };
    hit.on('pointerdown', go);
    this.input.keyboard.on('keydown-ENTER', go);
    this.input.keyboard.on('keydown-SPACE', go);
  }

  _doZoom() {
    const cam = this.cameras.main;
    this.tweens.add({
      targets: cam, zoom: 26, duration: 3000, ease: 'Sine.easeInOut',
      onUpdate: () => focusCam(cam, ROOMS.monitor.x, ROOMS.monitor.y),
      onComplete: () => {
        // Fade to warm white and hand off: the next scene fades in from the same white
        cam.fade(600, ...FADE_WARM);
        this.time.delayedCall(600, () => this.scene.start('SpotifyScene'));
      },
    });
  }
}

// ── Song select ────────────────────────────────────────────────────────────
// Keys: UP/DOWN pick a track, LEFT/RIGHT switch Normal/Remix, ENTER plays.
class SpotifyScene extends Phaser.Scene {
  constructor() { super('SpotifyScene'); }

  create() {
    this.cameras.main.fadeIn(600, ...FADE_WARM);
    this.selectedSong = null;
    this.remix = false;
    this.add.art(0, 0, 'menu_bg').setOrigin(0);
    ptext(this, 16, 12, 'TRACKZ', { ...TXT.head, size: 4 }, 0, 0);
    ptext(this, 18, 36, "JACK'S ROTATION", { size: 1, color: PAL.cream, outline: PAL.ink }, 0, 0);
    this.modeTxt = ptext(this, GAME_W - 14, 18, '', { size: 1, color: PAL.cream, outline: PAL.ink }, 1, 0.5);
    this.footer = ptext(this, GAME_W / 2, GAME_H - 10, '↑↓ PICK A TRACK    ← → MODE    ENTER RUN', { size: 1, color: PAL.cream, outline: PAL.ink });
    this._buildPreview();
    this._buildSongRows();
  }

  /** Right column: a window into the selected song's world. */
  _buildPreview() {
    const x = 246, y = 52;
    this.preview = { x, y, w: 220, h: 134 };
    panel(this, x - 3, y - 3, 226, 140, { fill: PAL.ink });
    this.card = this.add.art(x, y, `card_${SONGS[0].env}`).setOrigin(0);
    this.placeTxt = ptext(this, x + 110, y + 146, '', { size: 2, color: PAL.gold, outline: PAL.ink }, 0.5, 0.5);
    this.lenTxt = ptext(this, x + 110, y + 160, '', { size: 1, color: PAL.cream, outline: PAL.ink }, 0.5, 0.5);
  }

  _buildSongRows() {
    const unlocked = store.get('secret_unlocked') === '1';
    const visible = SONGS.filter(s => !s.secret || unlocked);
    const rowH = visible.length > 4 ? 34 : 40, x0 = 14, w = 222, startY = 50;

    this.rows = visible.map((song, i) => {
      const y = startY + i * rowH;
      const bg = this.add.graphics();
      const won = store.get(`win_${song.idx}`) === '1';
      // Record sleeve: album colour, vinyl peeking out (gold vinyl once won)
      const sy = y + (rowH - 22) / 2;
      gfx(this.add.graphics().setDepth(1))
        .circle(PAL.ink, x0 + 30, sy + 11, 10).circle(won ? PAL.gold : '#1e1720', x0 + 30, sy + 11, 9).circle(song.albumColor, x0 + 30, sy + 11, 3)
        .rect(PAL.ink, x0 + 9, sy - 0.5, 23, 23).rect(song.secret ? '#2a1240' : song.albumColor, x0 + 9.5, sy, 22, 22)
        .rect('#ffffff', x0 + 9.5, sy, 22, 5, 0.18).rect('#000000', x0 + 9.5, sy + 19, 22, 3, 0.2);
      if (song.secret) ptext(this, x0 + 20.5, sy + 11, '★', { size: 2, color: PAL.violet }).setDepth(1);
      const artist = ptext(this, x0 + 46, y + rowH / 2 - 5, song.label, { size: 1, color: song.secret ? '#d8a8ff' : PAL.mute }, 0, 0.5).setDepth(1);
      const title = ptext(this, x0 + 46, y + rowH / 2 + 4, song.sublabel, { size: 2, color: PAL.cream }, 0, 0.5).setDepth(1);
      const bestTxt = ptext(this, x0 + w - 6, y + rowH / 2, '', { size: 1, color: PAL.mute }, 1, 0.5).setDepth(1);
      const paint = on => {
        bg.clear();
        if (on) drawPanel(bg, x0 - 1, y, w + 2, rowH - 2, { fill: PAL.plum2, alpha: 0.9 });
        title.setColor(on ? PAL.gold : PAL.cream);
        artist.setAlpha(on ? 1 : 0.8);
      };

      const hit = this.add.zone(x0, y, w, rowH).setOrigin(0, 0).setInteractive();
      hit.on('pointerover', () => this.menu?.set(i));
      hit.on('pointerdown', () => this._pick(i));
      return { song, paint, bestTxt };
    });
    this.rows.forEach(row => this._showBest(row, 'normal'));

    this.menu = keyMenu(this, this.rows.length, (i, on) => { this.rows[i].paint(on); if (on) this._showMode(); }, i => this._pick(i), { guard: 300 });
    this._showMode();
    ['LEFT', 'RIGHT', 'A', 'D'].forEach(k => this.input.keyboard.on('keydown-' + k, () => {
      if (this._remixOpen(this.menu.index)) { this.remix = !this.remix; this._showMode(); }
    }));
  }

  _showBest(row, mode) {
    const best = store.get(bestKey(row.song.idx, mode)), grade = store.get(gradeKey(row.song.idx, mode));
    row.bestTxt.setText(best ? `${best}${grade ? '  ' + grade : ''}` : 'NEW').setColor(grade ? PAL.gold : PAL.mute);
  }

  _remixOpen(i) { return store.get(`win_${this.rows[i].song.idx}`) === '1'; }

  _showMode() {
    if (!this.menu) return;   // first draw happens while the menu is being built
    const i = this.menu.index, song = this.rows[i].song;
    const open = this._remixOpen(i);
    if (!open) this.remix = false;
    this.rows.forEach((row, k) => this._showBest(row, k === i && this.remix ? 'remix' : 'normal'));
    this.modeTxt.setText(open ? `◀ ${this.remix ? 'REMIX' : 'NORMAL'} ▶` : 'WIN THIS TRACK TO UNLOCK REMIX')
      .setColor(this.remix ? '#ff8ad8' : PAL.cream);
    this.card.setTexture(`card_${song.env}`);
    this.placeTxt.setText(WORLDS.name(song.env));
    this.lenTxt.setText(`${clock(TRACKZ_BEATMAPS[song.audioKey].endTime)} RUN${this.remix ? '  REMIX: FASTER, MORE TO JUMP' : ''}`);
  }

  _pick(i) {
    if (this.selectedSong !== null) return;
    const { song } = this.rows[i];
    this.selectedSong = song;
    this._selectSong(song, this.remix && this._remixOpen(i) ? 'remix' : 'normal');
  }

  /** Flash the pick, then dive into the postcard: it's the world you're about to run. */
  _selectSong(song, mode) {
    this.footer.setText(`NOW PLAYING  ${song.label}: ${song.sublabel}${TrackzCore.modeOf(mode).label}`).setColor(PAL.gold);
    const p = this.preview, cam = this.cameras.main;
    this.time.delayedCall(450, () => {
      this.tweens.add({
        targets: cam, zoom: 14, duration: 2000, ease: 'Sine.easeInOut',
        onUpdate: () => focusCam(cam, p.x + p.w * 0.3, p.y + p.h * 0.72),
        onComplete: () => {
          cam.fade(500, ...FADE_WARM);
          this.time.delayedCall(500, () => this.scene.start('RunnerScene', { songIdx: song.idx, mode }));
        },
      });
    });
  }
}

// ── RunnerScene ────────────────────────────────────────────────────────────
// Jack's x is driven by the song clock (x = speed × song time), so obstacles
// placed on beats stay on beats even if frames drop. Vertical motion uses the
// fixed-step physics in chart.js, the same code the tests replay.
class RunnerScene extends Phaser.Scene {
  constructor() { super('RunnerScene'); }

  init(data) {
    this.songCfg = SONGS[data.songIdx ?? 0];
    this.env = this.songCfg.env;
    this.mode = data.mode === 'remix' ? 'remix' : 'normal';
    this.T = TrackzCore.TUNING;
    this.map = TRACKZ_BEATMAPS[this.songCfg.audioKey];
    const ck = `${this.songCfg.audioKey}:${this.mode}`;
    CHART_CACHE[ck] ??= TrackzCore.buildChart(this.map, this.songCfg.audioKey, this.mode);
    this.chart = CHART_CACHE[ck].map(o => ({ ...o, sprite: null, press: null, done: false }));   // fresh per-run copies
    this.speed = TrackzCore.modeOf(this.mode).speed;
    this.stats = TrackzCore.newStats();
    this.lives = this.T.lives;
    this.jackBody = TrackzCore.newBody();
    this.songTime = 0;
    this.simTime = 0;
    this.invincibleUntil = -1;
    this.gameActive = false;
    this.flagpole = null;
    this.nextSpawn = 0;    // next chart index to create a sprite for
    this.judgeFrom = 0;    // first chart index not yet judged
    this.lastBeat = -1;
    this.music = null;
    this.rainFx = null;
    this._progressStep = -1;
  }

  create() {
    this.cameras.main.fadeIn(550, ...FADE_WARM);
    this._buildEnvironment();
    this._buildJack();
    this._buildHUD();
    this._buildInput();
    this.flagX = RUN_X0 + this.speed * (this.map.endTime + this.T.flagLead);
    const first = this.chart[0];
    this.countIn = first ? [3, 2, 1, 0].map((n, k) => ({ time: this.map.beats[first.beat - 4 + k], text: n ? String(n) : 'GO!' })).filter(c => c.time != null) : [];
    this._titleCard();
    this._startMusic();
    this.gameActive = true;
    // Phaser reuses the scene object, so per-run listeners come off when the run ends
    this.events.on('postupdate', this._follow, this);
    this.events.once('shutdown', () => { this.events.off('postupdate', this._follow, this); this.music?.stop(); });
  }

  _buildEnvironment() {
    this.world = WORLDS.mount(this, this.env);
    if (this.env === 'candy') this.rainFx = WORLDS.rain(this);
    if (this.env === 'boulevard') for (let i = 0; i < 3; i++) this._launchBgCar(i * 1300);
  }

  /** Background traffic on the far lane of the Strip (scenery, never an obstacle). */
  _launchBgCar(delay) {
    this.time.delayedCall(delay, () => {
      if (!this.scene.isActive()) return;
      const ltr = Math.random() < 0.5;
      const car = this.add.image(ltr ? -30 : GAME_W + 30, 222, 'bgcar')
        .setScrollFactor(0).setDepth(3.5).setOrigin(0.5, 1).setFlipX(!ltr).setScale(HALF * 0.8);
      this.tweens.add({
        targets: car, x: ltr ? GAME_W + 30 : -30, duration: Phaser.Math.Between(2200, 3800), ease: 'Linear',
        onComplete: () => { car.destroy(); this._launchBgCar(Phaser.Math.Between(600, 2200)); },
      });
    });
  }

  _buildJack() {
    const k = `jack_${this.env}_`;
    this.jackFrames = { run: [0, 1, 2, 3].map(i => k + i), jump: k + 'jump', slide: k + 'slide' };
    this.jack = this.add.art(RUN_X0, JACK_GROUND_Y, this.jackFrames.run[0]).setDepth(6);
  }

  /** The camera keeps Jack at screen x = 120; every layer slides by its own parallax
   *  factor. Scroll snaps to whole canvas px so the fine grid never shimmers. */
  _follow() {
    const sx = Math.max(0, Math.round((this.jack.x - 120) * PX.ART) / PX.ART);
    this.cameras.main.scrollX = sx;
    const t = this.time.now / 1000;
    this.world.update(sx, t);
    this.rainFx?.(t);
  }

  _buildHUD() {
    const fixed = o => o.setScrollFactor(0).setDepth(10);
    this.heartIcons = [0, 1, 2].map(i => fixed(this.add.art(8 + i * 12, 7, 'heart').setOrigin(0, 0)));
    this.scoreTxt = fixed(ptext(this, GAME_W - 8, 6, '0', { size: 3, color: PAL.paper, outline: PAL.ink, ow: 2 }, 1, 0));
    this.comboTxt = fixed(ptext(this, GAME_W - 8, 20, '', { size: 2, color: PAL.gold, outline: PAL.ink, ow: 2 }, 1, 0));
    this.progress = fixed(this.add.graphics());
    fixed(ptext(this, GAME_W / 2, 18, `${this.songCfg.label}: ${this.songCfg.sublabel}${TrackzCore.modeOf(this.mode).label}`, { size: 1, color: PAL.cream, outline: PAL.ink }));
    this.caption = fixed(ptext(this, GAME_W / 2, 74, '', { ...TXT.head, size: 4, align: 'center' }).setAlpha(0));
    const hintBg = fixed(this.add.rectangle(GAME_W / 2, GAME_H - 9, 330, 11, hexNum(PAL.plum), 0.8));
    this.hint = fixed(ptext(this, GAME_W / 2, GAME_H - 9, 'JUMP ON THE BEAT: SPACE / UP (HOLD = HIGHER)    DOWN: SLIDE    ESC: PAUSE', { size: 1, color: PAL.cream }));
    this.time.delayedCall(6000, () => this.tweens.add({ targets: [this.hint, hintBg], alpha: 0, duration: 500 }));
  }

  /** Opening card in the reference's chunky gold captions: artist over title. */
  _titleCard() {
    const title = this.songCfg.sublabel, size = Math.min(6, Math.floor(880 / (title.length * 7)));
    const a = ptext(this, GAME_W / 2, 50, this.songCfg.label, { size: 2, color: PAL.cream, outline: PAL.ink, ow: 2 });
    const b = ptext(this, GAME_W / 2, 74, title, { ...TXT.title, size });
    [a, b].forEach(o => o.setScrollFactor(0).setDepth(10).setAlpha(0));
    this.tweens.add({ targets: [a, b], alpha: 1, duration: 300, delay: 250 });
    this.tweens.add({ targets: [a, b], alpha: 0, duration: 400, delay: 2400, onComplete: () => { a.destroy(); b.destroy(); } });
  }

  /** Redraws only when the marker moves a canvas pixel. */
  _drawProgress() {
    const w = 140, p = Phaser.Math.Clamp(this.songTime / this.map.endTime, 0, 1), step = Math.round(w * p * PX.ART);
    if (step === this._progressStep) return;
    this._progressStep = step;
    drawProgress(this.progress, 170, 8, w, p, this.songCfg.accent);
  }

  _showCaption(text, color = PAL.gold, hold = 900) {
    this.tweens.killTweensOf(this.caption);
    this.caption.setStyle({ color }, text).setAlpha(1).setScale(HALF * 1.25);
    this.tweens.add({ targets: this.caption, scale: HALF, duration: 140, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.caption, alpha: 0, delay: hold, duration: 300 });
  }

  _popup(text, color) {
    const p = ptext(this, this.jack.x + 10, this.jack.y - 26, text, { size: 2, color, outline: PAL.ink, ow: 2 }).setDepth(20);
    this.tweens.add({ targets: p, y: p.y - 16, alpha: 0, duration: 650, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
  }

  /** Input is edge-driven: every press and release first runs the physics up to
   *  that exact moment, so frame rate can never change how high or when Jack jumps. */
  _buildInput() {
    const kb = this.input.keyboard;
    this.held = { jump: false, slide: false };
    ['SPACE', 'UP', 'W'].forEach(k => {
      kb.on('keydown-' + k, e => { if (!e.repeat) this._press('jump'); });
      kb.on('keyup-' + k, () => this._release('jump'));
    });
    ['DOWN', 'S'].forEach(k => {
      kb.on('keydown-' + k, e => { if (!e.repeat) this._press('slide'); });
      kb.on('keyup-' + k, () => this._release('slide'));
    });
    ['ESC', 'P'].forEach(k => kb.on('keydown-' + k, () => this._pauseGame()));
    this.input.on('pointerdown', () => this._press('jump'));
    this.input.on('pointerup', () => this._release('jump'));
  }

  _release(type) {
    if (this.gameActive) this._advanceTo(this._clock());
    this.held[type] = false;
  }

  /** A jump or slide press: credit it to the nearest obstacle that wants that move, then act. */
  _press(type) {
    if (!this.gameActive) return;
    const t = this._clock();
    this._advanceTo(t);
    if (!this.gameActive) return;
    this.held[type] = true;
    let best = null;
    for (let i = this.judgeFrom; i < this.chart.length; i++) {
      const o = this.chart[i];
      if (o.time - t > this.T.judgeReach) break;
      if (o.done || o.press != null || TrackzCore.KINDS[o.kind].action !== type || Math.abs(t - o.time) > this.T.judgeReach) continue;
      if (!best || Math.abs(t - o.time) < Math.abs(t - best.time)) best = o;
    }
    if (best) best.press = t;   // first press counts, so mashing doesn't help
    if (type === 'jump') TrackzCore.jump(this.jackBody, this.T);
    else TrackzCore.slide(this.jackBody);
  }

  _pauseGame() {
    if (!this.gameActive) return;
    this.gameActive = false;
    this.music?.pause();
    this.scene.pause();
    this.scene.launch('PauseScene', { songIdx: this.songCfg.idx, mode: this.mode });
  }

  _resumeGame() {
    this.held = { jump: false, slide: false };   // keys let go during the pause never sent their keyup here
    this.gameActive = true;
    this.music?.resume();
    this.scene.resume();
  }

  _startMusic() {
    this.music = this.sound.add(this.songCfg.audioKey, { loop: false, volume: 0.75 });
    this.music.play();
  }

  /** Song time in seconds: the audio clock, never running backwards. */
  _clock() { return Math.max(this.songTime, (this.music?.seek || 0) + this.T.latency); }

  _spawnObstacle(o) {
    o.x = RUN_X0 + TrackzCore.obstacleX(o, this.speed);
    if (o.kind === 'over') {
      // Hanging banner, bottom edge KINDS.over.bottom up: too tall to jump, so you slide under
      o.sprite = this.add.art(o.x, GROUND_Y - TrackzCore.KINDS.over.bottom, `over_${this.env}`).setOrigin(0.5, 1).setDepth(5);
      return;
    }
    const names = SPRITES.KIND_ART[this.env][o.kind];
    const name = names[o.variant % names.length], art = SPRITES.OBSTACLES[name];
    const spr = this.add.art(o.x, GROUND_Y, `obs_${name}`).setOrigin(0.5, 1).setDepth(5);
    // The sprite's own box (drawn to match the art); hitsObstacle caps it at the tested kind
    o.hw = art.hw;
    o.hh = art.hh;
    if (art.round) {
      spr.setOrigin(0.5, 0.5).setY(GROUND_Y - spr.displayHeight / 2);
      this.tweens.add({ targets: spr, angle: -360, duration: 900, repeat: -1 });
    }
    o.sprite = spr;
  }

  _hit(o) {
    o.done = true;
    TrackzCore.scoreHit(this.stats);
    this.lives--;
    this.heartIcons.forEach((h, i) => h.setTexture(i < this.lives ? 'heart' : 'heart_empty'));
    this.invincibleUntil = this.simTime + this.T.invincible;
    this.cameras.main.shake(120, 0.006);
    this.tweens.add({ targets: this.jack, alpha: 0.25, duration: 100, yoyo: true, repeat: 4, onComplete: () => this.jack.setAlpha(1) });
    this._popup('MISS', PAL.coral);
    if (this.lives <= 0) this._die();
  }

  /** Collisions at one physics step, with the same hit test the tests use. */
  _checkCollisions(t) {
    const x = this.speed * t;
    for (let i = this.judgeFrom; i < this.nextSpawn; i++) {
      const o = this.chart[i];
      if (o.done || !TrackzCore.hitsObstacle(this.jackBody, o, x, this.speed, this.T)) continue;
      if (t < this.invincibleUntil) { o.done = true; continue; }   // ran through while flashing: no points
      this._hit(o);
      if (!this.gameActive) return;
    }
  }

  /** Score obstacles Jack has fully passed without touching. */
  _judgePassed() {
    const x = this.jack.x;
    while (this.judgeFrom < this.nextSpawn) {
      const o = this.chart[this.judgeFrom];
      if (!o.done && x < o.x + (Math.min(o.hw ?? Infinity, TrackzCore.KINDS[o.kind].w) + this.T.jackBox.w) / 2) break;
      if (!o.done) {
        o.done = true;
        const grade = TrackzCore.judge(o.press, o.time, this.T);
        const pts = TrackzCore.scoreClear(this.stats, grade, this.T);
        const [label, color] = JUDGE_STYLE[grade];
        this._popup(`${label} +${pts}`, color);
      }
      this.judgeFrom++;
    }
  }

  _onBeat(i) {
    this.tweens.add({ targets: this.scoreTxt, scale: HALF * 1.12, duration: 60, yoyo: true });
    for (const c of this.countIn) if (Math.abs(c.time - this.map.beats[i]) < 0.01) this._showCaption(c.text, PAL.paper, 350);
  }

  update() {
    if (!this.gameActive) return;
    const t = this._clock();
    this.songTime = t;

    this._advanceTo(t);
    if (!this.gameActive) return;

    this.jack.x = RUN_X0 + this.speed * t;
    this.jack.y = JACK_GROUND_Y - this.jackBody.h;
    this._animateJack(t);

    for (let i = this.judgeFrom; i < this.nextSpawn; i++) {
      const o = this.chart[i];
      if (o.intro && !o.introShown && o.time - t < this.T.introLead) { o.introShown = true; this._showCaption(o.intro, PAL.paper, 1300); }
    }
    this._judgePassed();
    for (let i = 0; i < this.judgeFrom; i++) {
      const o = this.chart[i];
      if (o.sprite && o.x < this.jack.x - 140) { this.tweens.killTweensOf(o.sprite); o.sprite.destroy(); o.sprite = null; }
    }

    // Beat pulse + count-in
    while (this.lastBeat + 1 < this.map.beats.length && this.map.beats[this.lastBeat + 1] <= t) this._onBeat(++this.lastBeat);

    this.scoreTxt.setText(String(this.stats.score));
    const mult = TrackzCore.multiplier(this.stats.combo, this.T);
    this.comboTxt.setText(this.stats.combo >= 2 ? `${this.stats.combo} COMBO  ${mult}X` : '');
    this._drawProgress();

    if (!this.flagpole && this.flagX < this.jack.x + GAME_W + 40) {
      this.flagpole = this.add.art(this.flagX, GROUND_Y, 'flagpole').setOrigin(0.5, 1).setDepth(8);
      this._showCaption('GRAB THE FLAG!', PAL.gold, 1200);
    }
    if (this.jack.x >= this.flagX - 6) this._catchFlag();
  }

  /** Physics catches up to song time `t` in fixed steps (collisions checked at every step). */
  _advanceTo(t) {
    // Spawn first: after a long stall Jack must still collide with everything he passes
    const ahead = this.speed * t + GAME_W;
    while (this.nextSpawn < this.chart.length && TrackzCore.obstacleX(this.chart[this.nextSpawn], this.speed) < ahead) {
      this._spawnObstacle(this.chart[this.nextSpawn++]);
    }
    const { jump: held, slide: down } = this.held;
    while (this.gameActive && this.simTime + this.T.step <= t) {
      TrackzCore.stepBody(this.jackBody, this.T, held, down);
      this.simTime += this.T.step;
      this._checkCollisions(this.simTime);
    }
  }

  /** Run cycle steps on the song's 16th notes (4 frames = one stride per beat), so Jack's feet are on the beat too. */
  _animateJack(t) {
    const b = this.jackBody, f = this.jackFrames;
    const key = !b.grounded ? f.jump : b.slideT > 0 ? f.slide : f.run[Math.floor(t / (15 / this.map.bpm)) % 4];
    if (this.jack.texture.key !== key) this.jack.setTexture(key);
  }

  _catchFlag() {
    this.gameActive = false;
    // Mario-style catch: the higher you grab the pole, the bigger the bonus
    const catchY = Phaser.Math.Clamp(this.jack.y, GROUND_Y - FLAGPOLE_H + 30, JACK_GROUND_Y);
    const bonus = Math.round((JACK_GROUND_Y - catchY) * this.T.flagHeightPoints);
    this.stats.score += bonus;
    this.scoreTxt.setText(String(this.stats.score));
    if (bonus > 15) this._popup(`+${bonus} HEIGHT BONUS`, PAL.gold);
    this.tweens.add({ targets: this.music, volume: 0, duration: 2200 });
    this.jack.setTexture(`jack_${this.env}_jump`);
    this.tweens.add({
      targets: this.jack, x: this.flagX, y: catchY, duration: 120, ease: 'Power1',
      onComplete: () => this.tweens.add({
        targets: this.jack, y: JACK_GROUND_Y, duration: 500, ease: 'Sine.easeIn',
        onComplete: () => { this.jack.setTexture(`jack_${this.env}_stand`); this.time.delayedCall(150, () => this._wrapBubble()); },
      }),
    });
  }

  _wrapBubble() {
    const b = bubble(this, this.jack.x, JACK_GROUND_Y - 18, "THAT'S A WRAP!").setAlpha(0);
    this.tweens.add({ targets: b, alpha: 1, duration: 250 });
    this.time.delayedCall(1300, () => {
      this.music?.stop();
      this.scene.start('WinScene', this._result(true));
    });
  }

  _die() {
    this.gameActive = false;
    this.tweens.add({ targets: this.music, volume: 0, duration: 500, onComplete: () => this.music?.stop() });
    const result = this._result(false);
    this.time.delayedCall(800, () => this.scene.start('GameOverScene', result));
  }

  /** Save bests/grades/unlocks, tell the parent page, and package the run for the end screens. */
  _result(won) {
    const s = this.stats, idx = this.songCfg.idx;
    const prev = parseInt(store.get(bestKey(idx, this.mode)) || '0', 10);
    if (s.score > prev) store.set(bestKey(idx, this.mode), s.score);
    let grade = null, firstWin = false, firstUnlock = false;
    if (won) {
      grade = TrackzCore.letter(s);
      const old = store.get(gradeKey(idx, this.mode));
      if (!old || GRADE_RANK[grade] > GRADE_RANK[old]) store.set(gradeKey(idx, this.mode), grade);
      firstWin = store.get(`win_${idx}`) !== '1';
      firstUnlock = store.get('secret_unlocked') !== '1';
      store.set(`win_${idx}`, '1');
      store.set('secret_unlocked', '1');
    }
    postScore(s.score);
    return {
      songIdx: idx, mode: this.mode, won, grade, firstWin, firstUnlock,
      stats: { ...s }, accuracy: TrackzCore.accuracy(s),
      best: Math.max(prev, s.score), newBest: s.score > prev,
      progress: Phaser.Math.Clamp(this.songTime / this.map.endTime, 0, 1),
      scroll: this.cameras.main.scrollX,
    };
  }
}

// ── Pause ──────────────────────────────────────────────────────────────────
class PauseScene extends Phaser.Scene {
  constructor() { super('PauseScene'); }

  init(data) {
    this.songCfg = SONGS[data.songIdx ?? 0];
    this.mode = data.mode || 'normal';
    this._leaving = false;
  }

  create() {
    this.add.rectangle(0, 0, GAME_W, GAME_H, hexNum(PAL.plum), 0.7).setOrigin(0);
    const pw = 180, ph = 168, px = Math.round(GAME_W / 2 - pw / 2), py = Math.round(GAME_H / 2 - ph / 2);
    panel(this, px, py, pw, ph);
    ptext(this, GAME_W / 2, py + 18, 'PAUSED', TXT.head);

    const bw = pw - 36, bh = 20, bx = px + 18;
    let by = py + 36;
    const items = [
      { label: 'RESUME', action: () => this._resume() },
      { label: 'RESTART', action: () => this._restart() },
      { label: 'QUIT', action: () => this._quit() },
    ];
    const draws = items.map((item, i) => {
      const d = pixelButton(this, bx, by, bw, bh, item.label, item.action, () => this.menu?.set(i));
      by += bh + 6;
      return d;
    });
    this.menu = keyMenu(this, items.length, (i, on) => draws[i](on), i => items[i].action(), { guard: 150 });

    // Volume slider (LEFT / RIGHT)
    const setVol = this._buildVolumeSlider(bx, by + 4, bw);
    this.input.keyboard.on('keydown-LEFT', () => setVol(this.sound.volume - 0.1));
    this.input.keyboard.on('keydown-RIGHT', () => setVol(this.sound.volume + 0.1));

    ['ESC', 'P'].forEach(k => this.input.keyboard.on('keydown-' + k, () => this._resume()));
  }

  _buildVolumeSlider(x, y, w) {
    ptext(this, x, y, 'VOLUME', TXT.small, 0, 0);
    const pct = ptext(this, x + w, y, '', TXT.small, 1, 0);
    ptext(this, GAME_W / 2, y + 30, '← → TO ADJUST', { size: 1, color: PAL.dim });
    const trackY = y + 12, trackH = 6;
    let vol = Phaser.Math.Clamp(this.sound.volume, 0, 1);
    const g = this.add.graphics();
    const draw = () => {
      const f = (...a) => gfx(g).rect(...a);
      g.clear();
      f(PAL.ink, x - 1, trackY - 1, w + 2, trackH + 2);
      f(PAL.plum2, x, trackY, w, trackH);
      const fillW = Math.round(w * vol);
      f(this.songCfg.accent, x, trackY, fillW, trackH); f(PAL.goldHi, x, trackY, fillW, 1);
      const tx = Phaser.Math.Clamp(x + fillW - 3, x, x + w - 6);
      f(PAL.ink, tx - 1, trackY - 4, 8, trackH + 8); f(PAL.paper, tx, trackY - 3, 6, trackH + 6);
      pct.setText(`${Math.round(vol * 100)}%`);
    };
    draw();

    const set = v => {
      vol = Math.round(Phaser.Math.Clamp(v, 0, 1) * 100) / 100;
      this.sound.volume = vol;
      setVolume(vol);
      draw();
    };
    const setFromPointer = pointer => set((pointer.worldX - x) / w);

    const zone = this.add.zone(x + w / 2, trackY + trackH / 2, w, 16).setInteractive();
    let dragging = false;
    zone.on('pointerdown', pointer => { dragging = true; setFromPointer(pointer); });
    zone.on('pointermove', pointer => { if (dragging) setFromPointer(pointer); });
    this.input.on('pointerup', () => { dragging = false; });
    return set;
  }

  _resume() {
    this.scene.get('RunnerScene')._resumeGame();
    this.scene.stop();
  }

  _restart() {
    postScore(this.scene.get('RunnerScene').stats.score);
    this.scene.stop('RunnerScene');
    goTo(this, 'RunnerScene', { songIdx: this.songCfg.idx, mode: this.mode });
  }

  _quit() {
    postScore(this.scene.get('RunnerScene').stats.score);
    this.scene.stop('RunnerScene');
    goTo(this, 'SpotifyScene');
  }
}

/** Two or three keyboard buttons in a row (LEFT/RIGHT + ENTER, plus hotkeys). */
function buttonRow(scene, y, items, w = 96) {
  const gap = w + 10, x0 = GAME_W / 2 - (gap * (items.length - 1)) / 2;
  const t0 = scene.time.now;
  const draws = items.map((it, i) => pixelButton(scene, x0 + i * gap - w / 2, y - 10, w, 20, it.text, () => it.go(), () => menu.set(i), 6));
  const menu = keyMenu(scene, items.length, (i, on) => draws[i](on), i => items[i].go(), { axis: 'x' });
  items.forEach(it => (it.keys || []).forEach(k => scene.input.keyboard.on('keydown-' + k, () => { if (scene.time.now - t0 > 450) it.go(); })));
}

// ── Win ────────────────────────────────────────────────────────────────────
class WinScene extends Phaser.Scene {
  constructor() { super('WinScene'); }
  init(data) { this.r = data; this.songCfg = SONGS[data.songIdx ?? 0]; this._leaving = false; }

  create() {
    this.cameras.main.fadeIn(400, ...FADE_WARM);
    const cfg = this.songCfg, r = this.r, s = r.stats;
    worldBackdrop(this, cfg.env, r.scroll || 0);

    // Results card
    const cx = 108;
    panel(this, 14, 14, 188, 212, { depth: 6 });
    const d = o => o.setDepth(7);
    d(ptext(this, cx, 28, `${cfg.sublabel}${TrackzCore.modeOf(r.mode).label}`, { size: 2, color: PAL.cream, maxWidth: 170, align: 'center' }));
    const gradeTxt = d(ptext(this, cx, 64, r.grade, { ...TXT.title, size: 9, color: r.grade === 'S' ? PAL.gold : PAL.paper })).setAlpha(0).setScale(HALF * 1.6);
    this.tweens.add({ targets: gradeTxt, scale: HALF, alpha: 1, duration: 420, delay: 250, ease: 'Expo.easeOut' });
    d(ptext(this, cx, 100, String(s.score), { size: 4, color: PAL.gold, outline: PAL.ink, ow: 2 }));
    d(ptext(this, cx, 116, r.newBest ? 'NEW BEST!' : `BEST ${r.best}`, { size: 1, color: r.newBest ? PAL.mint : PAL.mute }));
    const rows = [['PERFECT', s.perfect, PAL.gold], ['GOOD', s.good, PAL.mint], ['OK', s.ok, PAL.mute], ['MISS', s.hits, PAL.coral],
      ['MAX COMBO', s.maxCombo, PAL.cream], ['ACCURACY', `${Math.round(r.accuracy * 100)}%`, PAL.cream]];
    rows.forEach(([k, v, c], i) => {
      const y = 134 + i * 12;
      d(ptext(this, 32, y, k, { size: 2, color: c }, 0, 0.5));
      d(ptext(this, 184, y, String(v), { size: 2, color: PAL.paper }, 1, 0.5));
    });
    if (r.firstWin && r.mode === 'normal') {
      const u = d(ptext(this, cx, 214, 'REMIX UNLOCKED FOR THIS TRACK', { size: 1, color: '#ff8ad8' }));
      this.tweens.add({ targets: u, alpha: 0.5, duration: 600, yoyo: true, repeat: -1 });
    }

    // Jack at the flagpole, the wizard walks in, a door appears
    const poleX = 430;
    this.add.image(poleX, GROUND_Y, 'flagpole').setOrigin(0.5, 1).setScale(HALF * 0.5).setDepth(6);
    this.add.art(poleX - 14, JACK_GROUND_Y, `jack_${cfg.env}_stand`).setDepth(7);
    this.time.delayedCall(700, () => this._enterWizard());

    this.add.rectangle(GAME_W / 2, GAME_H - 8, 300, 11, hexNum(PAL.plum), 0.85).setDepth(8);
    ptext(this, GAME_W / 2, GAME_H - 8, 'ENTER: FOLLOW HIM    R: RUN IT BACK    M: MENU', { size: 1, color: PAL.cream }).setDepth(9);
    const kb = this.input.keyboard;
    kb.on('keydown-ENTER', () => { if (this.doorOpen) goTo(this, 'RecordRoomScene', { songIdx: cfg.idx }); });
    kb.on('keydown-R', () => goTo(this, 'RunnerScene', { songIdx: cfg.idx, mode: r.mode }));
    ['M', 'ESC'].forEach(k => kb.on('keydown-' + k, () => goTo(this, 'SpotifyScene')));
  }

  _enterWizard() {
    this.wizard = this.add.art(GAME_W + 24, GROUND_Y, 'wizard').setOrigin(0.5, 1).setFlipX(true).setDepth(7);
    const walk = this.time.addEvent({ delay: 140, repeat: 7, callback: () => this.wizard.setTexture(this.wizard.texture.key === 'wizard' ? 'wizard_1' : 'wizard') });
    this.tweens.add({ targets: this.wizard, x: 362, duration: 1100, ease: 'Linear', onComplete: () => { walk.remove(); this.wizard.setTexture('wizard'); this._wizardTap(); } });
  }

  _wizardTap() {
    this.tweens.add({
      targets: this.wizard, y: GROUND_Y - 4, duration: 90, yoyo: true,
      onComplete: () => {
        for (let i = 0; i < 10; i++) {
          const star = this.add.art(this.wizard.x - 60 + Phaser.Math.Between(-20, 20), GROUND_Y - 12 + Phaser.Math.Between(-20, 8), 'spark').setDepth(8);
          this.tweens.add({ targets: star, y: star.y - 30, alpha: 0, duration: 700, ease: 'Quad.easeOut', onComplete: () => star.destroy() });
        }
        this._showDoor();
      },
    });
    const b = bubble(this, 362, GROUND_Y - 50, 'FOLLOW ME...').setAlpha(0);
    this.tweens.add({ targets: b, alpha: 1, duration: 400 });
  }

  _showDoor() {
    const doorX = 268;
    this.door = this.add.art(doorX, GROUND_Y, 'door').setOrigin(0.5, 1).setAlpha(0).setDepth(6);
    this.tweens.add({
      targets: this.door, alpha: 1, duration: 500,
      onComplete: () => {
        this.doorOpen = true;
        this.door.setInteractive().on('pointerdown', () => goTo(this, 'RecordRoomScene', { songIdx: this.songCfg.idx }));
        ptext(this, doorX, GROUND_Y - 38, 'ENTER', { size: 1, color: PAL.gold, outline: PAL.ink }).setDepth(8);
        if (this.r.firstUnlock) {
          const t = ptext(this, doorX, GROUND_Y - 50, '★ SECRET TRACK UNLOCKED', { size: 1, color: '#d8a8ff', outline: PAL.ink }).setDepth(8);
          this.tweens.add({ targets: t, alpha: 0.5, duration: 600, yoyo: true, repeat: -1 });
        }
      },
    });
  }
}

// ── Death ──────────────────────────────────────────────────────────────────
class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOverScene'); }
  init(data) { this.r = data; this._leaving = false; }

  create() {
    const r = this.r, cfg = SONGS[r.songIdx ?? 0], s = r.stats;
    this.cameras.main.fadeIn(300, ...FADE_PLUM);
    worldBackdrop(this, cfg.env, r.scroll || 0, 0.78);
    const d = o => o.setDepth(7);
    // The sun's gone down: everything drained to plum, the title in coral
    d(ptext(this, GAME_W / 2, 54, 'YOU DIED', { size: 7, bold: true, color: PAL.coral, outline: PAL.ink, ow: 2, shadow: '#5a1020', sy: 4, hi: '#ffb0a0' }));

    // How far you got, on the song's own timeline
    const g = d(this.add.graphics());
    drawProgress(g, 120, 92, 240, r.progress, cfg.accent);
    d(ptext(this, GAME_W / 2, 108, `${cfg.sublabel}${TrackzCore.modeOf(r.mode).label}: ${Math.round(r.progress * 100)}% OF THE WAY`, TXT.small));

    d(ptext(this, GAME_W / 2, 134, String(s.score), { size: 4, color: PAL.paper, outline: PAL.ink, ow: 2 }));
    d(ptext(this, GAME_W / 2, 152, r.newBest ? 'NEW BEST!' : `BEST ${r.best}`, { size: 2, color: r.newBest ? PAL.mint : PAL.mute }));
    d(ptext(this, GAME_W / 2, 164, `MAX COMBO ${s.maxCombo}`, TXT.small));

    buttonRow(this, 204, [
      { text: 'RETRY (R)', keys: ['R'], go: () => goTo(this, 'RunnerScene', { songIdx: cfg.idx, mode: r.mode }) },
      { text: 'MENU (M)', keys: ['M', 'ESC'], go: () => goTo(this, 'SpotifyScene') },
    ]);
  }
}

// ── Record room ────────────────────────────────────────────────────────────
class RecordRoomScene extends Phaser.Scene {
  constructor() { super('RecordRoomScene'); }

  init(data) {
    // The turntable spins whatever you just conquered (defaults to the secret track)
    this.lastSong = SONGS[data?.songIdx ?? 4];
  }

  create() {
    this.cameras.main.fadeIn(400, ...FADE_PLUM);
    this.add.art(0, 0, 'room_record').setOrigin(0);
    ptext(this, GAME_W / 2, 14, 'THE RECORD ROOM', { ...TXT.head, size: 3 });

    // Gold record wall: one frame per main song
    const mains = SONGS.filter(s => !s.secret);
    const wins = mains.map(s => store.get(`win_${s.idx}`) === '1');
    const fg = this.add.graphics();
    const { rect: f, circle: ring } = gfx(fg);
    mains.forEach((song, i) => {
      const x = 66 + i * 116 - (i > 1 ? 20 : 0), y = 64;
      f(PAL.ink, x - 26, y - 26, 52, 52); f('#8a5a2a', x - 25, y - 25, 50, 50); f('#c98a2a', x - 25, y - 25, 50, 1);
      f('#120a10', x - 21, y - 21, 42, 42);
      if (wins[i]) {
        ring('#c98a2a', x, y, 17); ring(PAL.gold, x, y, 16);
        for (const rr of [13, 10]) { fg.lineStyle(0.5, hexNum(PAL.goldLo), 1); fg.strokeCircle(x, y, rr); }
        f(PAL.goldHi, x - 9, y - 10, 5, 1); f(PAL.goldHi, x - 10, y - 9, 2, 3);
        ring(song.albumColor, x, y, 6); ring(PAL.ink, x, y, 1.5);
      } else {
        ring('#2a2030', x, y, 17);
        ptext(this, x, y, '?', { size: 3, color: '#5a4a66' });
      }
      ptext(this, x, y + 33, song.label, { size: 1, color: wins[i] ? PAL.gold : PAL.dim });
    });

    const wonCount = wins.filter(Boolean).length, full = wonCount === mains.length;
    ptext(this, GAME_W / 2, 112, full ? '★ FULL ROTATION CONQUERED ★' : `${wonCount}/${mains.length} GOLD RECORDS EARNED`, { size: 1, color: full ? PAL.gold : PAL.cream, outline: PAL.ink });
    ptext(this, GAME_W / 2, 122, '★ SECRET TRACK ADDED TO YOUR ROTATION', { size: 1, color: '#d8a8ff', outline: PAL.ink });

    this._buildTurntable();

    // The door you came through, set into the left wall
    this.add.art(26, 190, 'door').setOrigin(0.5, 1);

    // Nav
    const menu = ptext(this, 12, GAME_H - 10, '← MENU (M)', { size: 1, color: PAL.cream, outline: PAL.ink }, 0, 0.5).setInteractive();
    menu.on('pointerdown', () => { if (this.cutsceneDone) goTo(this, 'SpotifyScene'); });
    const sheet = ptext(this, GAME_W - 12, GAME_H - 10, 'CHARACTER SHEET (C) →', { size: 1, color: PAL.gold, outline: PAL.ink }, 1, 0.5).setInteractive();
    sheet.on('pointerdown', () => { if (this.cutsceneDone) goTo(this, 'EasterEggScene'); });
    this.uiBits = [menu, sheet, this.spinBtn.bg, this.spinBtn.label];   // hidden during the cutscene
    this._leaving = false;
    this.input.keyboard.on('keydown', e => {
      if (!this.cutsceneDone) { this._skipCutscene(); return; }
      if (e.code === 'Enter' || e.code === 'Space') this._toggleSpin();
      else if (e.code === 'KeyM' || e.code === 'Escape') goTo(this, 'SpotifyScene');
      else if (e.code === 'KeyC') goTo(this, 'EasterEggScene');
    });

    // Wizard intro cutscene on first visit; he just hangs out after that
    if (store.get('rr_cutscene_seen') !== '1') {
      this._playCutscene();
    } else {
      this.cutsceneDone = true;
      this.wizard = this.add.art(364, 216, 'wizard').setOrigin(0.5, 1).setFlipX(true);
      this.jackChar = this.add.art(46, 216, 'jack_rooftop_stand').setOrigin(0.5, 1);
    }

    // Stop the needle when leaving the room
    this.events.once('shutdown', () => { this.nowPlaying?.stop(); });
  }

  _playCutscene() {
    this.cutsceneDone = false;
    this.uiBits.forEach(b => b.setAlpha(0));
    this.csTimers = [];
    this.csBubble = null;

    // Light spills from the door as it opens
    const spill = this.add.rectangle(26, 190, 26, 34, hexNum(PAL.goldHi), 0).setOrigin(0.5, 1);
    this.tweens.add({ targets: spill, fillAlpha: 0.4, duration: 350, yoyo: true });

    // Wizard steps out, then Jack follows him in
    this.wizard = this.add.art(26, 200, 'wizard').setOrigin(0.5, 1).setAlpha(0);
    this.tweens.add({ targets: this.wizard, alpha: 1, x: 80, y: 216, duration: 1000, ease: 'Quad.easeOut' });
    this.jackChar = this.add.art(26, 204, 'jack_rooftop_stand').setOrigin(0.5, 1).setAlpha(0);
    this.csTimers.push(this.time.delayedCall(900, () => {
      this.tweens.add({ targets: this.jackChar, alpha: 1, x: 44, y: 216, duration: 800, ease: 'Quad.easeOut' });
    }));

    // Dialogue beats: bubble appears over whoever is talking
    const beats = [
      [2000, () => this._say(this.wizard, 'WELCOME TO THE GOLD RECORD ROOM.')],
      [4700, () => this._say(this.wizard, 'EVERY TRACK YOU CONQUER HANGS HERE IN GOLD. FILL THE WALL.')],
      [7900, () => this._say(this.jackChar, "...WHY'S THE RECORD ON THE PLAYER CRACKED?")],
      [10800, () => this._say(this.wizard, 'ONE HELL OF A NIGHT DID THAT. SPIN IT AND FIND OUT.')],
      [13600, () => this._endCutscene()],
    ];
    beats.forEach(([t, fn]) => this.csTimers.push(this.time.delayedCall(t, fn)));

    this.skipHint = ptext(this, GAME_W - 8, 30, 'ANY KEY TO SKIP', { size: 1, color: PAL.dim }, 1, 0);
    this.input.on('pointerdown', this._skipCutscene, this);
  }

  _say(target, str) {
    this.csBubble?.destroy();
    this.csBubble = bubble(this, target.x, target.y - target.displayHeight - 2, str, { maxWidth: 150 }).setAlpha(0);
    this.tweens.add({ targets: this.csBubble, alpha: 1, duration: 250 });
  }

  _skipCutscene() {
    if (this.cutsceneDone) return;
    this.csTimers.forEach(t => t.remove());
    this.tweens.killTweensOf([this.wizard, this.jackChar]);
    this.wizard.setAlpha(1).setPosition(80, 216);
    this.jackChar.setAlpha(1).setPosition(44, 216);
    this._endCutscene();
  }

  _endCutscene() {
    this.cutsceneDone = true;
    this.input.off('pointerdown', this._skipCutscene, this);
    this.csBubble?.destroy();
    this.skipHint?.destroy();
    this.uiBits.forEach(b => b.setAlpha(1));
    store.set('rr_cutscene_seen', '1');
    // Wizard wanders over to keep the turntable company
    this.wizard.setFlipX(true);
    this.tweens.add({ targets: this.wizard, x: 364, duration: 1400, ease: 'Sine.easeInOut' });
  }

  _buildTurntable() {
    const tx = GAME_W / 2, ty = 160;
    const g = this.add.graphics();
    const f = (...a) => gfx(g).rect(...a);
    // Table + deck
    f(PAL.ink, tx - 57, ty + 19, 114, 9); f('#5a3a20', tx - 56, ty + 20, 112, 7); f('#8a5a30', tx - 56, ty + 20, 112, 1);
    f('#3a2414', tx - 50, ty + 27, 7, 26); f('#3a2414', tx + 43, ty + 27, 7, 26);
    f(PAL.ink, tx - 47, ty - 3, 94, 24); f('#2a2236', tx - 46, ty - 2, 92, 22); f('#4a3e5a', tx - 46, ty - 2, 92, 1);
    f(PAL.gold, tx + 34, ty + 14, 6, 2);
    // Spinning record: its own graphics object so it can rotate
    this.disc = this.add.graphics({ x: tx - 14, y: ty + 9 });
    const dc = (c, r) => gfx(this.disc).circle(c, 0, 0, r);
    dc('#0a0a0c', 12); dc('#2a2a30', 10.5); dc('#0a0a0c', 9.5); dc('#1e1e24', 8); dc('#0a0a0c', 7);
    dc(this.lastSong.albumColor, 4);   // label matches the song
    this.disc.fillStyle(0x5a5a64, 1); this.disc.fillRect(4, -0.5, 7, 1);   // glint so the spin reads
    // The crack: jagged seam from the rim toward the label
    this.disc.fillStyle(0xd8d8e2, 1);
    [[-3, -12, 1, 4], [-2.5, -8, 1, 3], [-3.5, -5, 1, 3], [-2.5, -3, 1, 2]].forEach(([x, y, w, h]) => this.disc.fillRect(x, y, w, h));
    // Tonearm
    f('#c8c0d0', tx + 22, ty, 1.5, 13); f('#c8c0d0', tx + 14, ty + 11, 10, 1.5); f(PAL.goldHi, tx + 21, ty - 2, 4, 3);

    this.nowPlaying = null;
    const bw = 170;
    this.spinBtn = pixelButton(this, tx - bw / 2, ty + 35, bw, 18, '', () => this._toggleSpin(), () => {});
    this.spinBtn.label.setStyle({ size: 1 });
    this._labelSpin();
  }

  _labelSpin() {
    this.spinBtn(true);
    this.spinBtn.label.setText(this.nowPlaying ? '◼ STOP (ENTER)' : `▶ SPIN (ENTER): ${this.lastSong.sublabel}`);
  }

  _toggleSpin() {
    if (!this.cutsceneDone) return;
    if (this.nowPlaying) {
      this.nowPlaying.stop();
      this.nowPlaying = null;
      this.spinTween?.stop();
    } else {
      this.nowPlaying = this.sound.add(this.lastSong.audioKey, { volume: 0.7 });
      this.nowPlaying.play();
      this.spinTween = this.tweens.add({ targets: this.disc, angle: 360, duration: 1800, repeat: -1 });
    }
    this._labelSpin();
  }
}

// ── Character sheet ────────────────────────────────────────────────────────
class EasterEggScene extends Phaser.Scene {
  constructor() { super('EasterEggScene'); }

  create() {
    this.cameras.main.fadeIn(400, ...FADE_PLUM);
    this.add.art(0, 0, 'sheet_bg').setOrigin(0);
    panel(this, 16, 12, GAME_W - 32, GAME_H - 24);
    ptext(this, GAME_W / 2, 26, 'CHARACTER SHEET', { size: 1, color: PAL.gold });

    // Portrait: Jack at 2× in a gold frame
    panel(this, 34, 40, 72, 92, { fill: '#2e1a40' });
    this.add.image(70, 88, 'jack_rooftop_0').setScale(1);

    ptext(this, 122, 50, 'JACK HICKS', { ...TXT.head, size: 4 }, 0, 0.5);
    ptext(this, 123, 66, 'CLASS: MEDIA STRATEGIST + AI BUILDER', { size: 1, color: PAL.cream }, 0, 0.5);

    const stats = [
      { label: 'STR', name: 'MEDIA OPS', val: 4, color: '#ff8a5a' },
      { label: 'INT', name: 'AI TOOLS', val: 5, color: '#7ad0ff' },
      { label: 'DEX', name: 'FILM / VIDEO', val: 4, color: PAL.gold },
      { label: 'CHA', name: 'BRAND VOICE', val: 5, color: '#ff8ab0' },
      { label: 'WIS', name: 'MMA IQ', val: 4, color: '#c89aff' },
    ];
    const gs = this.add.graphics();
    stats.forEach((st, i) => {
      const y = 86 + i * 20;
      ptext(this, 122, y, st.label, { size: 2, color: PAL.gold }, 0, 0.5);
      ptext(this, 146, y, st.name, { size: 2, color: PAL.cream }, 0, 0.5);
      for (let p = 0; p < 5; p++) {
        const px = GAME_W - 118 + p * 18;
        gfx(gs).rect(PAL.ink, px - 0.5, y - 3.5, 15, 7).rect(p < st.val ? st.color : PAL.plum2, px, y - 3, 14, 6);
        if (p < st.val) gfx(gs).rect('#ffffff', px, y - 3, 14, 1, 0.35);
      }
    });

    // Enter portfolio (hidden in the offline build)
    const btn = ptext(this, GAME_W / 2, GAME_H - 46, '[ CLICK FOR MY PORTFOLIO ]', { size: 2, color: PAL.mint }).setInteractive();
    btn.on('pointerdown', () => window.open('https://hicksjack14.github.io/Portfolio/', '_blank'));
    if (window.TRACKZ_OFFLINE) btn.setVisible(false).disableInteractive();

    const back = ptext(this, GAME_W / 2, GAME_H - 26, 'BACK TO MENU (ESC)', { size: 1, color: PAL.mute }).setInteractive();
    this._leaving = false;
    back.on('pointerdown', () => goTo(this, 'SpotifyScene'));
    this.input.keyboard.on('keydown', e => { if (['Escape', 'Enter', 'Space', 'KeyM'].includes(e.code)) goTo(this, 'SpotifyScene'); });
  }
}

// ── Phaser Config ──────────────────────────────────────────────────────────
const config = {
  type: Phaser.AUTO,
  width: GAME_W * PX.ART,
  height: GAME_H * PX.ART,
  backgroundColor: PAL.plum,
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  plugins: { scene: [{ key: 'PixelCam', plugin: PixelCamPlugin, mapping: 'pixelCam' }] },
  scene: [BootScene, CinematicScene, SpotifyScene, RunnerScene, PauseScene, WinScene, GameOverScene, RecordRoomScene, EasterEggScene],
};

window.__game = new Phaser.Game(config);
