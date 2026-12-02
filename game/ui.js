// ── UI kit: camera, Golden Hour palette, panels, bubbles, keyboard menus ────
// Shared by every scene. Browser globals (PAL, PixelCamPlugin, keyMenu, goTo, store…).

/** Golden Hour palette (mockup A). */
const PAL = {
  ink: '#2a120c', plum: '#1c1028', plum2: '#2a1838', dusk: '#4a2257', rose: '#93345a',
  gold: '#f6c35a', goldHi: '#fff0c0', goldLo: '#c98a2a', cream: '#ffe9b8', paper: '#fff1d6',
  coral: '#ff5a4e', mint: '#8fe0c0', mute: '#b8a0a8', dim: '#7a6070', violet: '#b266ff',
};
/** '#rrggbb' → 0xrrggbb (numbers pass through). */
const hexNum = c => typeof c === 'string' ? parseInt(c.slice(1), 16) : c;
/** Camera fade colours. */
const FADE_WARM = PX.rgb(PAL.paper), FADE_PLUM = PX.rgb(PAL.plum);

/**
 * Scene plugin (installed for every scene in the game config): each scene
 * renders on the 960×540 canvas through a camera zoomed 2× from the top-left,
 * so scene code keeps using 480×270 world units while art drawn at 2× shows
 * every texture pixel. Applied on every (re)start, before preload/create.
 */
class PixelCamPlugin extends Phaser.Plugins.ScenePlugin {
  boot() {
    this.systems.events.on('ready', () => this.scene.cameras.main.setOrigin(0, 0).setZoom(PX.ART));
  }
}

/** `this.add.art(x, y, key)`: an image of a 2× texture, shown at its real size. */
Phaser.GameObjects.GameObjectFactory.register('art', function (x, y, key) {
  return this.displayList.add(new Phaser.GameObjects.Image(this.scene, x, y, key).setScale(1 / PX.ART));
});

/** Point a zoomed camera at world (x, y) (centerOn assumes origin 0.5). */
function focusCam(cam, x, y) {
  cam.scrollX = x - cam.width / 2 / cam.zoom;
  cam.scrollY = y - cam.height / 2 / cam.zoom;
}

/** Shorthand for PixelText (origin centred by default). */
const ptext = PX.text;

/** Text styles used across screens. Sizes are canvas px per font px (2 → 7 world px tall). */
const TXT = {
  title: { size: 6, bold: true, color: PAL.gold, outline: PAL.ink, ow: 2, shadow: PAL.ink, sy: 4, hi: PAL.goldHi },
  head:  { size: 3, bold: true, color: PAL.gold, outline: PAL.ink, ow: 2, shadow: PAL.ink, sy: 2, hi: PAL.goldHi },
  small: { size: 1, color: PAL.mute },
};

/** Graphics drawing in palette colours: rect(c, x, y, w, h, a) and circle(c, x, y, r). */
function gfx(g) {
  return {
    rect(c, x, y, w, h, a = 1) { g.fillStyle(hexNum(c), a); g.fillRect(x, y, w, h); return this; },
    circle(c, x, y, r) { g.fillStyle(hexNum(c), 1); g.fillCircle(x, y, r); return this; },
  };
}

/**
 * Paint a pixel frame onto `g`: ink edge with notched corners, coloured
 * border, fill, top sheen. Half-pixel world rects = 1 canvas px lines.
 */
function drawPanel(g, x, y, w, h, { fill = PAL.plum, border = PAL.gold, alpha = 0.94 } = {}) {
  gfx(g)
    .rect(PAL.ink, x + 1, y, w - 2, h, alpha).rect(PAL.ink, x, y + 1, w, h - 2, alpha)
    .rect(border, x + 1.5, y + 0.5, w - 3, 1).rect(border, x + 1.5, y + h - 1.5, w - 3, 1)
    .rect(border, x + 0.5, y + 1.5, 1, h - 3).rect(border, x + w - 1.5, y + 1.5, 1, h - 3)
    .rect(fill, x + 1.5, y + 1.5, w - 3, h - 3, alpha)
    .rect(PAL.goldHi, x + 1.5, y + 1.5, w - 3, 0.5, 0.18);
  return g;
}

/** A new Graphics holding one panel. */
function panel(scene, x, y, w, h, { depth = 0, ...style } = {}) {
  return drawPanel(scene.add.graphics().setDepth(depth), x, y, w, h, style);
}

/**
 * Speech bubble anchored by its tail tip at (x, y), kept inside the camera's
 * view. Returns a container so it fades as one.
 */
function bubble(scene, x, y, str, { maxWidth = 170, depth = 20 } = {}) {
  const t = ptext(scene, 0, 0, str, { size: 2, color: PAL.ink, maxWidth, align: 'center' }, 0.5, 1);
  const w = Math.ceil(t.displayWidth) + 12, h = Math.ceil(t.displayHeight) + 9;
  const view = scene.cameras.main.scrollX;
  const bx = Phaser.Math.Clamp(x, view + w / 2 + 4, view + GAME_W - w / 2 - 4);
  const g = scene.add.graphics();
  const left = -w / 2, top = -h - 5;
  const tx = Phaser.Math.Clamp(x - bx, left + 6, -left - 6);
  gfx(g)
    .rect(PAL.ink, left + 1, top, w - 2, h).rect(PAL.ink, left, top + 1, w, h - 2)
    .rect(PAL.paper, left + 1, top + 1, w - 2, h - 2).rect(PAL.cream, left + 1, top + h - 2.5, w - 2, 1.5)
    .rect(PAL.ink, tx - 3, top + h - 1, 6, 2).rect(PAL.ink, tx - 2, top + h + 1, 4, 2).rect(PAL.ink, tx - 1, top + h + 3, 2, 2)
    .rect(PAL.paper, tx - 2, top + h - 1, 4, 1.5).rect(PAL.paper, tx - 1, top + h + 0.5, 2, 1.5);
  t.setPosition(0, top + h - 4);
  return scene.add.container(bx, y, [g, t]).setDepth(depth);
}

/** localStorage that never throws (private windows, sandboxed iframes). */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, String(v)); } catch { /* run still works, it just won't remember */ } },
};

/**
 * Keyboard menu: arrows (or W/S, A/D) move, Enter/Space picks.
 * `draw(i, on)` repaints item i. Picks are ignored for `guard` ms so a
 * held jump key from the run can't fire a menu button by accident.
 */
function keyMenu(scene, count, draw, pick, { axis = 'y', start = 0, guard = 450 } = {}) {
  let i = start;
  const t0 = scene.time.now;
  for (let k = 0; k < count; k++) draw(k, k === i);
  const move = d => { draw(i, false); i = (i + d + count) % count; draw(i, true); };
  const kb = scene.input.keyboard;
  const [prev, next] = axis === 'y' ? [['UP', 'W'], ['DOWN', 'S']] : [['LEFT', 'A'], ['RIGHT', 'D']];
  prev.forEach(k => kb.on('keydown-' + k, () => move(-1)));
  next.forEach(k => kb.on('keydown-' + k, () => move(1)));
  const go = e => { if (!e.repeat && scene.time.now - t0 > guard) pick(i); };
  kb.on('keydown-ENTER', go);
  kb.on('keydown-SPACE', go);
  return { get index() { return i; }, set(j) { draw(i, false); i = j; draw(i, true); } };
}

/**
 * A pixel button: plum with cream text, gold with ink text when selected.
 * Returns draw(on), with the label on draw.label and the frame on draw.bg.
 */
function pixelButton(scene, x, y, w, h, label, onClick, onHover, depth = 0) {
  const g = scene.add.graphics().setDepth(depth);
  const t = ptext(scene, x + w / 2, y + h / 2, label, { size: 2, color: PAL.cream }).setDepth(depth);
  const draw = on => {
    g.clear();
    gfx(g)
      .rect(PAL.ink, x + 1, y, w - 2, h).rect(PAL.ink, x, y + 1, w, h - 2)
      .rect(on ? PAL.gold : PAL.plum2, x + 1, y + 1, w - 2, h - 2)
      .rect(on ? PAL.goldHi : PAL.dusk, x + 1, y + 1, w - 2, 1)
      .rect(on ? PAL.goldLo : PAL.ink, x + 1, y + h - 2, w - 2, 1);
    t.setColor(on ? PAL.ink : PAL.cream);
  };
  draw(false);
  const zone = scene.add.zone(x + w / 2, y + h / 2, w, h).setInteractive();
  zone.on('pointerover', onHover);
  zone.on('pointerdown', onClick);
  draw.label = t;
  draw.bg = g;
  return draw;
}

/** Fade out (plum by default, `rgb` to override), then start another scene (once). */
function goTo(scene, key, data, { ms = 300, rgb = FADE_PLUM } = {}) {
  if (scene._leaving) return;
  scene._leaving = true;
  scene.cameras.main.fade(ms, ...rgb);
  scene.time.delayedCall(ms, () => scene.scene.start(key, data));
}

/** Song progress bar with the flag at the end (HUD + death screen). */
function drawProgress(g, x0, y, w, p, accent) {
  const fx = x0 + Math.round(w * p * 2) / 2;
  g.clear();
  gfx(g)
    .rect(PAL.ink, x0 - 1, y - 1, w + 2, 4).rect(PAL.dusk, x0, y, w, 2)
    .rect(accent, x0, y, fx - x0, 2).rect(PAL.goldHi, x0, y, fx - x0, 0.5)
    .rect(PAL.ink, fx - 2, y - 2, 4, 6).rect(PAL.paper, fx - 1.5, y - 1.5, 3, 5)
    .rect(PAL.ink, x0 + w + 3, y - 5, 1.5, 10).rect(PAL.paper, x0 + w + 3.5, y - 4.5, 0.5, 9)
    .rect(PAL.ink, x0 + w + 4.5, y - 5, 6, 4).rect(PAL.coral, x0 + w + 4.5, y - 4.5, 5, 3);
}
