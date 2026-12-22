// Poster state: Tempo clock, bar-by-bar rearrangement, beat bloom and hue
import { Num, Shaping, Tempo } from 'pts';
import { seeded } from '@/random.ts';
import { bestSetting, type Rect, type Setting, type WordMetrics } from './layout.ts';
import { HUES, lerpHue, paletteFor, type Palette } from './palette.ts';
import { buildTree, layoutTree, retarget, type Node } from './tree.ts';

export interface Slot {
  word: string;
  /** Where the cell is heading this bar, and where it is now. */
  to: Rect;
  cur: Rect;
  set: Setting;
  metrics: WordMetrics;
}

export type Bloom = 'disc' | 'square' | 'triangle' | 'ring';
const BLOOMS: Bloom[] = ['disc', 'square', 'triangle', 'ring'];
/** One easing per bar, so the cells do not always settle the same way. */
const EASES = [Shaping.cubicInOut, Shaping.sineInOut, Shaping.quadraticInOut, Shaping.cubicOut];
/** Share of a bar the cells spend moving; the rest is held still so the bill can be read. */
const MOVE = 0.4;
const HUE_MS = 900;
export const PAD = 6;

export interface PosterOptions {
  words: string[];
  bpm: number;
  /** Largest number of cells (words shown). */
  count: number;
  /** Smallest side of any cell, px. */
  min: number;
}

export function createPoster(o: PosterOptions) {
  const tempo = new Tempo(o.bpm);
  const slots: Slot[] = [];
  let sheet: Rect | null = null;
  let tree: Node | null = null;
  let metrics: WordMetrics[] = [];
  let bar = 0;
  let barT = 0;
  let ease = EASES[0]!;
  let hue = { from: HUES[0]!, to: HUES[0]!, at: 0 };
  let hueNow = HUES[0]!;
  let now = 0;
  let palette = paletteFor(hueNow);
  let paletteKey = -1;

  const poster = {
    tempo,
    slots,
    hold: false,
    /** A fixed hue picked from the chips, or null to step through the phrases. */
    lock: null as number | null,
    bloom: { cell: 0, kind: 'disc' as Bloom, t: 0, count: 0, accent: false },
    get bar() {
      return bar;
    },
    get palette(): Palette {
      return palette;
    },
    count: o.count,
    min: o.min,

    /** Lays the sheet out afresh with no easing: on first start, resize and when the type metrics change. */
    layout(next: Rect, m: WordMetrics[]) {
      sheet = next;
      metrics = m;
      arrange(true);
    },

    /** Starts a blend to a fixed hue (a chip), or back to stepping through the phrases. */
    pickHue(h: number | null) {
      poster.lock = h;
      startHue(h ?? HUES[Math.floor(bar / 4) % HUES.length]!);
    },

    /** Moves cells and colours to this frame; call once per frame after the Tempo has run. */
    update(time: number) {
      now = time;
      const e = ease(Num.clamp(barT / MOVE, 0, 1));
      if (tree && sheet) {
        const rects: Rect[] = [];
        layoutTree(tree, sheet, e, poster.min, rects);
        slots.forEach((s, i) => (s.cur = rects[i] ?? s.cur));
      }
      const u = Num.clamp((now - hue.at) / HUE_MS, 0, 1);
      hueNow = lerpHue(hue.from, hue.to, Shaping.sineInOut(u));
      const key = Math.round(hueNow * 2);
      if (key !== paletteKey) {
        paletteKey = key;
        palette = paletteFor(hueNow);
      }
    },
  };

  function startHue(to: number): void {
    hue = { from: hueNow, to, at: now };
  }

  /**
   * A new arrangement for the words. Most bars only move the splits of the same tree (the cells ease and
   * always tile the sheet); every fourth bar, and any layout, cuts to a fresh tree on the downbeat.
   */
  function arrange(instant: boolean): void {
    if (!sheet) return;
    const rnd = seeded(bar * 7919 + Math.round(sheet.w * 31 + sheet.h));
    const cut = instant || !tree || bar % 4 === 0;
    if (cut) tree = buildTree(sheet, Math.min(poster.count, o.words.length), poster.min, rnd);
    else retarget(tree!, rnd);
    const target: Rect[] = [];
    layoutTree(tree!, sheet, 1, poster.min, target);
    const next = target.map((to, i): Slot => {
      const m = metrics[i];
      const set = m ? bestSetting(to, m, PAD) : { rot: false, lines: 1 as const };
      return { word: o.words[i]!, to, cur: cut ? to : (slots[i]?.cur ?? to), set, metrics: m ?? { whole: 1, parts: [] } };
    });
    slots.length = 0;
    slots.push(...next);
    barT = cut ? 1 : 0;
  }

  // Tempo callbacks must return void | boolean, so these are blocks, not assignments.
  tempo.every(4).progress((count, t, ms, isStart) => {
    barT = t;
    now = ms;
    if (!isStart || count === bar) return;
    bar = count;
    // A held poster keeps its layout and colours; the beat keeps blooming.
    if (poster.hold) return;
    ease = EASES[bar % EASES.length]!;
    arrange(false);
    if (poster.lock === null && bar % 4 === 0) startHue(HUES[(bar / 4) % HUES.length]!);
  });

  tempo.every(1).progress((count, t) => {
    const b = poster.bloom;
    if (count !== b.count) {
      b.count = count;
      const n = Math.max(1, slots.length);
      b.cell = (b.cell + 2 + (count % 3)) % n;
      b.kind = BLOOMS[count % BLOOMS.length]!;
      b.accent = count % 4 === 0;
    }
    b.t = t;
  });

  return poster;
}

export type Poster = ReturnType<typeof createPoster>;
