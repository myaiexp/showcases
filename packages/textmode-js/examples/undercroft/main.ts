// Undercroft: a torch-lit dungeon crawl in one textmode.js sketch: lights, layers, FIGlet banners, markup, touch
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';
import { drain, newGame } from './game.ts';
import { drawBanner, bannerAlpha, deathDetail, drawHud, type Banner } from './hud.ts';
import { createPlay } from './play.ts';
import { addFlashes, drawWorld, type Flash } from './scene.ts';
import { createUi } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const card = stage.preview;
  // Cells are square, so a font size is a cell size: the view gets bigger glyphs on a desktop, smaller on a phone.
  const cellPx = (w: number): number => (card ? 12 : w < 560 ? 13 : 16);
  const hudPx = (w: number): number => (card ? 9 : w < 560 ? 10 : 12);
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(cellPx(stage.size.width)), plugins: [FigletPlugin] }));
  const hud = t.layers.add({ fontSize: stage.fontSize(hudPx(stage.size.width)) });
  const banner = t.layers.add({ fontSize: stage.fontSize(12), opacity: 0, visible: false });

  const flashes: Flash[] = [];
  let g!: ReturnType<typeof newGame>;
  let play!: ReturnType<typeof createPlay>;
  let ui: ReturnType<typeof createUi> | null = null;
  let current: (Banner & { font: 'big' | 'small'; rowsPerLine: number }) | null = null;
  let deathAt = -1;
  let showDeathAt = -1;
  let logCols = 30;
  const fonts = { big: { rows: 7, cols: 8 }, small: { rows: 5, cols: 6 } };
  const figs = {} as Record<'big' | 'small', ReturnType<typeof t.parseFigFont>>;

  /** The biggest FIGfont and cell size that fits the text across the stage, stacking words when one line is too wide. */
  const showBanner = (text: string, rgb: [number, number, number], extra: Partial<Banner>, fade: Banner['fade'], now: number): void => {
    const w = stage.size.width;
    const h = stage.size.height;
    const options: string[][] = [[text], text.split(' ')].filter((o, i) => i === 0 || o.length > 1);
    for (const lines of options) {
      for (const font of ['big', 'small'] as const) {
        for (const cell of card ? [12, 9] : [16, 13, 11, 9]) {
          t.figFont(figs[font]);
          const cols = Math.max(...lines.map((l) => t.figTextWidth(l)));
          const rowsPerLine = fonts[font].rows;
          if (cols * cell > w * 0.94 || (lines.length * (rowsPerLine + 1) + 6) * cell > h) continue;
          banner.fontSize(stage.fontSize(cell));
          banner.show();
          current = { lines, rgb, font, rowsPerLine, born: now, fade, ...extra };
          return;
        }
      }
    }
  };
  const depthBanner = (now: number): void => showBanner(`DEPTH ${g.depth}`, [255, 206, 112], {}, [250, 500, 1100], now);

  const layout = (): void => {
    const w = stage.size.width;
    t.fontSize(stage.fontSize(cellPx(w)));
    hud.fontSize(stage.fontSize(hudPx(w)));
    logCols = Math.max(12, Math.floor(w / hudPx(w)) - 2);
  };

  t.setup(() => {
    for (const k of ['big', 'small'] as const) {
      figs[k] = t.parseFigFont(`undercroft-${k}`, blockFont({ ...fonts[k], layout: 'fitted' }));
    }
    t.figTextAlign('center');
    t.figTextBaseline('top');
    t.inputGrid(t.layers.base.grid!);
    // The game's dice are one of the library's named random streams.
    const dice = t.randomStream('undercroft');
    const seed = card ? 11 : (Date.now() % 90000) + 1;
    g = newGame(seed, () => dice.random());
    play = createPlay(
      g,
      {
        descend: () => {
          const now = t.millis;
          depthBanner(now);
          play.pause(now + 1100);
        },
        death: () => {
          deathAt = t.millis;
          showDeathAt = deathAt + 1500;
        },
        restart: () => {
          deathAt = showDeathAt = -1;
          flashes.length = 0;
          depthBanner(t.millis);
        },
      },
      { autoStart: true, seed },
    );
    if (!card) {
      ui = createUi(stage, (dx, dy) => play.press(dx, dy, t.millis), (dir) => (play.held = dir));
    }
    layout();
    depthBanner(t.millis);
  });
  stage.onResize(() => t.grid && layout());

  // Input: tap or click a cell to walk there; arrows and WASD step; a swipe steps; every one takes the torch from the autopilot.
  if (!card) {
    let press: { x: number; y: number; at: number } | null = null;
    stage.pointer(t, {
      down: (p) => (press = { x: p.x, y: p.y, at: t.millis }),
      up: (p) => {
        const start = press;
        press = null;
        if (!start || !g) return;
        if (g.dead) return play.again(t.millis);
        if (Math.hypot(p.x - start.x, p.y - start.y) > 1.5 || t.millis - start.at > 600) return;
        play.walkTo(g.x + Math.round(p.x), g.y + Math.round(p.y), t.millis);
      },
    });
    t.swipe((d) => {
      if (!g || g.dead) return;
      const horizontal = Math.abs(d.direction.x) > Math.abs(d.direction.y);
      play.press(horizontal ? Math.sign(d.direction.x) : 0, horizontal ? 0 : Math.sign(d.direction.y), t.millis);
    });
    const KEYS: Record<string, [number, number]> = {
      ArrowUp: [0, -1], w: [0, -1], k: [0, -1], ArrowDown: [0, 1], s: [0, 1], j: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], h: [-1, 0], ArrowRight: [1, 0], d: [1, 0], l: [1, 0],
      ' ': [0, 0], '.': [0, 0],
    };
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || !g) return;
        if (e.key === 'Enter' && g.dead) return play.again(t.millis);
        const dir = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
        if (!dir) return;
        e.preventDefault();
        play.press(dir[0], dir[1], t.millis);
      },
      { signal: stage.signal },
    );
  }

  t.draw(() => {
    if (!g) return;
    const now = t.millis;
    play.tick(now);
    addFlashes(flashes, drain(g), now);
    const dim = g.dead ? Math.max(0, 1 - (now - deathAt) / 1400) : 1;
    drawWorld(t, g, flashes, now, dim);
    if (showDeathAt >= 0 && now >= showDeathAt) {
      showDeathAt = -1;
      showBanner('REST HERE', [226, 74, 86], { detail: deathDetail(g), prompt: card ? undefined : 'Descend again' }, [900, 1, 0], now);
    }
    if (current) {
      const a = bannerAlpha(current, now);
      banner.opacity(a);
      if (a <= 0 && now - current.born > 1000) {
        current = null;
        banner.hide();
      }
    }
    ui?.hint(play.auto && !g.dead);
  });
  hud.draw(() => g && drawHud(t, g, card ? 2 : 3, logCols));
  banner.draw(() => {
    if (!current) return t.clear();
    t.figFont(figs[current.font]);
    drawBanner(t, current, current.rowsPerLine, t.millis);
  });
  return stage.dispose;
};

export default mount;
