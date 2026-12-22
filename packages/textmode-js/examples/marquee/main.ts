// Marquee: a cinema sign whose FIGlet title is a field of bulbs lit by per-cell colour resolvers
//
// Base layer: night wall, red panel, gold trim, unlit sockets (the same figText, dimmed).
// Bulb layer: BLEND_ADDITIVE plus a bloom filter; every lit bulb is one figText cell whose colour
// comes from patterns.ts. A tapped bulb stutters and dies until "Fix bulbs".
import { textmode } from 'textmode.js';
import { FigletPlugin, type FigTextCellContext } from 'textmode.figlet.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { bulbFont, plainCols, plainFont } from './bulb-font.ts';
import { cleanTitle } from './bitmaps.ts';
import { LINE_GAP, TIER_ROWS, fitTitle, type TitlePlan, type Tier } from './fit.ts';
import { centreIn, layoutSign, type SignLayout } from './layout.ts';
import {
  bulbColor, bulbHealth, bulbLevel, changeFlare, spellCycle, spellRanks,
  type BulbCell, type ColorSet, type PatternEnv, type PatternId, type Rgb, PATTERNS, COLOR_SETS,
} from './patterns.ts';
import { drawBackdrop, drawSocket, drawTrim, gx, gy, panelColor } from './scene.ts';
import { HEAD, TITLES, showtimes } from './titles.ts';
import { createUi, type Ui } from './ui.ts';
import './style.css';

const RING_KEY = 100000;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const cellPx = (w: number): number => (preview ? (w < 420 ? 8 : 9) : clamp(Math.round(w / 100), 10, 14));
  const t = stage.own(
    textmode.create({ ...stage.size, fontSize: stage.fontSize(cellPx(stage.size.width)), plugins: [FigletPlugin, FiltersPlugin] }),
  );
  const bulbs = t.layers.add({ blendMode: t.BLEND_ADDITIVE, fontSize: stage.fontSize(cellPx(stage.size.width)) });

  // --- state -------------------------------------------------------------------------------------
  let text = TITLES[0]!;
  let pattern: PatternId = 'spell';
  let colors: ColorSet = 'warm';
  let changedAt = 0;
  let now = 0;
  let auto = true;
  let titleNo = 0;
  let killedThisTitle = false;
  let ranks = spellRanks(text);
  const killed = new Map<number, number>();
  let fonts: Record<Tier, ReturnType<typeof t.parseFigFont>> | null = null;
  let ui: Ui | null = null;
  let reserved = 0;
  let pointer: { x: number; y: number; at: number } | null = null;

  const touch = (): void => {
    changedAt = now;
  };
  const setTitle = (raw: string, mark = true): void => {
    text = cleanTitle(raw) || ' ';
    ranks = spellRanks(text);
    killed.clear();
    killedThisTitle = false;
    if (mark) touch();
  };
  const sync = (): void => ui?.sync({ title: text.trim(), pattern, colors, dead: killed.size });

  // --- layout and fit -----------------------------------------------------------------------------
  let memo: { key: string; L: SignLayout; plan: TitlePlan; head: string; foot: string } | null = null;
  const measure = (tier: Tier, s: string): number => (tier === 'small' ? plainCols(s) : fonts![tier].measureText(s).cols);
  const frame = (): NonNullable<typeof memo> => {
    const { cols, rows } = t.layers.base.grid!;
    const key = `${text}|${cols}|${rows}|${reserved}`;
    if (memo?.key === key) return memo;
    const L = layoutSign(cols, rows, reserved);
    const width = L.cx1 - L.cx0 + 1;
    memo = { key, L, plan: fitTitle(text, width, L.titleRows, measure), head: HEAD, foot: showtimes(text, width) };
    return memo;
  };
  const pitchOf = (tier: Tier): number => (tier === 'large' ? 2 : 1);

  // --- one pass of the title or a small line -----------------------------------------------------
  const spots = { n: 0, x: [] as number[], y: [] as number[], key: [] as number[] };
  const cell: BulbCell = { inputIndex: 0, lineIndex: 0, subRow: 0, subCol: 0, col: 0, row: 0 };
  let lit: { rgb: Rgb; level: number } = { rgb: [0, 0, 0], level: 0 };

  const placeLine = (L: SignLayout, plan: TitlePlan, i: number): { x: number; y: number } => {
    const line = plan.lines[i]!;
    const top = centreIn(L, 0, plan.rows).y + i * (TIER_ROWS[plan.tier] + LINE_GAP);
    return { x: L.cx0 + Math.floor((L.cx1 - L.cx0 + 1 - line.cols) / 2), y: top };
  };

  /** Draws the title's lines in one layer; `lite` is the lit pass, otherwise the dim sockets. */
  const drawTitle = (L: SignLayout, plan: TitlePlan, lite: boolean, glow = 0): void => {
    t.figFont(fonts![plan.tier]);
    t.figTextAlign('left');
    t.figTextBaseline('top');
    const pitch = pitchOf(plan.tier);
    const env: PatternEnv = { time: now, age: now - changedAt, pitch, ranks: ranks.ranks, letters: ranks.letters };
    const flare = changeFlare(env.age);
    plan.lines.forEach((line, li) => {
      const p = placeLine(L, plan, li);
      const ax = gx(L, p.x);
      const ay = gy(L, p.y);
      t.figText(line.text, ax, ay, {
        horizontalLayout: 'full',
        charColor: (c: FigTextCellContext) => {
          const gi = line.start + c.inputIndex;
          const key = (gi * 8 + c.subRow) * 16 + c.subCol;
          const dead = killed.has(key) && bulbHealth(killed.get(key), now) === 0;
          if (!lite) return dead ? [34, 16, 20] : [112, 70, 50];
          cell.inputIndex = gi;
          cell.lineIndex = li;
          cell.subRow = c.subRow;
          cell.subCol = c.subCol;
          cell.col = p.x + c.col;
          cell.row = p.y + c.row;
          let level = bulbLevel(pattern, cell, env);
          if (pattern !== 'spell') level = Math.max(level, flare);
          if (pointer && now - pointer.at < 2.5) {
            const d = Math.hypot(ax + c.col - pointer.x, (ay + c.row - pointer.y) * 1.6);
            level = Math.max(level, 1.1 * clamp(1 - d / 7, 0, 1));
          }
          const hp = bulbHealth(killed.get(key), now);
          level = hp > 1 ? hp : level * hp;
          const rgb = bulbColor(colors, cell, pitch, level);
          lit = { rgb, level };
          const n = spots.n++;
          spots.x[n] = ax + c.col;
          spots.y[n] = ay + c.row;
          spots.key[n] = key;
          return level < 0.02 ? [0, 0, 0, 0] : rgb;
        },
        cellColor: lite
          ? () => (lit.level < 0.05 ? [0, 0, 0, 0] : [lit.rgb[0] * 0.14, lit.rgb[1] * 0.14, lit.rgb[2] * 0.14])
          : (c: FigTextCellContext) => panelColor(L, p.y + c.row, glow),
      });
    });
  };

  /** "NOW SHOWING" and the showtimes: small font, steadily lit with a slow flicker. */
  const drawSmall = (L: SignLayout, s: string, row: number): void => {
    t.figFont(fonts!.small);
    t.figTextAlign('left');
    t.figTextBaseline('top');
    const w = plainCols(s) - 1;
    const x = L.cx0 + Math.floor((L.cx1 - L.cx0 + 1 - w) / 2);
    const ax = gx(L, x);
    t.figText(s, ax, gy(L, row), {
      horizontalLayout: 'full',
      charColor: (c: FigTextCellContext) => {
        const level = 0.8 + 0.2 * Math.sin(now * 2.2 + c.inputIndex * 1.7) + clamp(changeFlare(now - changedAt) - 0.2, 0, 1);
        const rgb = bulbColor(colors === 'redwhite' ? 'warm' : colors, cell, 1, level);
        return rgb;
      },
      cellColor: [0, 0, 0, 0],
    });
  };

  // --- the ring of border bulbs ---------------------------------------------------------------
  const ringLevel = (i: number, n: number): number => {
    const v = ((((i - now * 12) % 8) + 8) % 8);
    const base = v < 2 ? 1 : v < 3 ? 0.55 : 0.2;
    return Math.max(base, changeFlare(now - changedAt) * 0.9, pattern === 'flash' ? (Math.floor(now / 0.5 + i * 0 + n * 0) % 2 === 0 ? 1 : 0.2) : 0);
  };

  // --- the sketch -------------------------------------------------------------------------------
  let started = false;
  t.setup(() => {
    fonts = { large: t.parseFigFont('bulbs-2', bulbFont(2)), compact: t.parseFigFont('bulbs-1', bulbFont(1)), small: t.parseFigFont('small', plainFont()) };
    setTitle(text, false);
    started = true;
  });

  const autopilot = (): void => {
    if (!auto) return;
    const age = now - changedAt;
    const hold = pattern === 'spell' ? spellCycle(ranks.letters) - 0.9 : 7.5;
    if (!killedThisTitle && age > hold * 0.5 && spots.n > 8) {
      killedThisTitle = true;
      for (const k of [0.31, 0.74]) killBulb(spots.key[Math.floor(k * spots.n)]!);
    }
    if (age > hold) {
      titleNo++;
      setTitle(TITLES[titleNo % TITLES.length]!);
      if (!preview) {
        pattern = PATTERNS[titleNo % PATTERNS.length]!.id;
        colors = COLOR_SETS[(titleNo * 3 + 1) % COLOR_SETS.length]!.id;
      } else colors = COLOR_SETS[titleNo % COLOR_SETS.length]!.id;
      sync();
    }
  };

  const killBulb = (key: number): void => {
    if (!killed.has(key) || bulbHealth(killed.get(key), now) > 0) killed.set(key, now);
    sync();
  };

  t.draw(() => {
    if (!started) return;
    now = t.secs;
    if (!preview && ui) {
      // The controls' height in grid rows: the sign stops above them.
      const rowPx = stage.size.height / t.layers.base.grid!.rows;
      const want = Math.ceil((ui.bar.offsetHeight + 4) / rowPx);
      if (want !== reserved) reserved = want;
    }
    const { L, plan, head, foot } = frame();
    const glow = clamp(changeFlare(now - changedAt) * 0.5, 0, 0.6);
    drawBackdrop(t, L, glow + 0.25);
    drawTrim(t, L, glow + 0.25);
    L.ring.forEach((r, i) => drawSocket(t, L, r.x, r.y, (killed.get(RING_KEY + i) ?? Infinity) < now - 1, glow));
    drawTitle(L, plan, false, glow + 0.25);
  });

  bulbs.draw(() => {
    if (!started) return;
    t.clear();
    const { L, plan, head, foot } = frame();
    spots.n = 0;
    t.char('o');
    drawTitle(L, plan, true);
    t.char('o');
    drawSmall(L, head, L.headRow);
    drawSmall(L, foot, L.footRow);
    t.char('o');
    L.ring.forEach((r, i) => {
      const hp = bulbHealth(killed.get(RING_KEY + i), now);
      const level = ringLevel(i, L.ring.length) * hp;
      if (level < 0.02) return;
      const rgb = bulbColor(colors, { ...cell, subCol: i, subRow: 0 }, 1, level);
      t.push();
      t.translate(gx(L, r.x), gy(L, r.y));
      t.charColor(rgb[0], rgb[1], rgb[2]);
      t.cellColor(rgb[0] * 0.2, rgb[1] * 0.2, rgb[2] * 0.2);
      t.point();
      t.pop();
      const n = spots.n++;
      spots.x[n] = gx(L, r.x);
      spots.y[n] = gy(L, r.y);
      spots.key[n] = RING_KEY + i;
    });
    autopilot();
    bulbs.filter('bloom', { threshold: 0.1, intensity: 3.4, radius: Math.max(4, cellPx(stage.size.width) * 1.3) * stage.size.pixelDensity });
  });

  // --- input: tap or click a bulb --------------------------------------------------------------
  stage.pointer(
    t,
    {
      down: (p) => {
        auto = false;
        pointer = { x: p.x, y: p.y, at: now };
        let best = -1;
        let bestD = 3;
        for (let i = 0; i < spots.n; i++) {
          const d = (spots.x[i]! - p.x) ** 2 + ((spots.y[i]! - p.y) * 0.8) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
        if (best >= 0) killBulb(spots.key[best]!);
      },
      move: (p) => {
        pointer = { x: p.x, y: p.y, at: now };
      },
    },
    { hover: true },
  );

  // --- the overlay (full view) ------------------------------------------------------------------
  if (!preview) {
    const use = (): void => {
      auto = false;
    };
    ui = createUi(
      stage.root,
      {
        onTitle: (raw) => (use(), setTitle(raw), sync()),
        onShuffle: () => (use(), setTitle(TITLES[++titleNo % TITLES.length]!), sync()),
        onPattern: (id) => (use(), (pattern = id), touch(), sync()),
        onColors: (id) => (use(), (colors = id), touch(), sync()),
        onFix: () => (use(), killed.clear(), sync()),
        onUse: use,
      },
      stage.signal,
    );
    sync();
  }

  stage.onResize((w) => {
    if (!t.grid) return;
    const px = stage.fontSize(cellPx(w));
    t.fontSize(px);
    bulbs.fontSize(px);
    memo = null;
  });

  return stage.dispose;
};

export default mount;
