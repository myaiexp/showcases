// The marquee's DOM-free model: the bulb font parses, the title fits the sign, the patterns behave
import { describe, expect, it } from 'vitest';
import { REQUIRED, bitmapFor, cleanTitle } from '../packages/textmode-js/examples/marquee/bitmaps.ts';
import { bulbCols, bulbFont, plainCols, plainFont } from '../packages/textmode-js/examples/marquee/bulb-font.ts';
import { fitTitle, type Measure } from '../packages/textmode-js/examples/marquee/fit.ts';
import { layoutSign } from '../packages/textmode-js/examples/marquee/layout.ts';
import {
  bulbColor, bulbHealth, bulbLevel, hash3, spellCycle, spellRanks, type BulbCell, type PatternEnv,
} from '../packages/textmode-js/examples/marquee/patterns.ts';

/** A FIGfont parser that follows the rules textmode.figlet.js applies (endmarks stripped, 102 required characters). */
function parseFig(flf: string): { height: number; hardblank: string; chars: Map<number, { lines: string[]; width: number }> } {
  const lines = flf.split('\n');
  const head = lines[0]!.trim().split(/\s+/);
  expect(head[0]!.slice(0, 5)).toBe('flf2a');
  const height = Number(head[1]);
  const comments = Number(head[5]);
  let at = 1 + comments;
  const chars = new Map<number, { lines: string[]; width: number }>();
  for (const code of REQUIRED) {
    const rows: string[] = [];
    for (let r = 0; r < height; r++) {
      const raw = lines[at++];
      expect(raw, `code ${code} row ${r} exists`).toBeTruthy();
      const mark = raw!.at(-1)!;
      let row = raw!;
      while (row.endsWith(mark)) row = row.slice(0, -1);
      if (r === height - 1) expect(raw!.endsWith(mark + mark), `code ${code}: last row has a double endmark`).toBe(true);
      rows.push(row);
    }
    chars.set(code, { lines: rows, width: Math.max(...rows.map((l) => l.length)) });
  }
  return { height, hardblank: head[0]!.slice(5), chars };
}

describe('the bulb fonts', () => {
  it.each([1, 2] as const)('pitch %i parses with every required code point', (pitch) => {
    const font = parseFig(bulbFont(pitch));
    expect(font.height).toBe(7);
    expect(font.chars.size).toBe(REQUIRED.length);
    for (const code of REQUIRED) {
      const ch = font.chars.get(code)!;
      expect(ch.lines).toHaveLength(7);
      expect(ch.width).toBeGreaterThan(0);
      // Only bulbs, blanks and the hardblank of the space glyph: no stray endmarks in a glyph.
      for (const row of ch.lines) expect(row).toMatch(/^[ o$]*$/);
    }
  });

  it('draws a bulb wherever the bitmap has one', () => {
    for (const pitch of [1, 2] as const) {
      const font = parseFig(bulbFont(pitch));
      for (const ch of 'AQ7?&') {
        const bits = bitmapFor(ch.charCodeAt(0));
        const rows = font.chars.get(ch.charCodeAt(0))!.lines;
        bits.forEach((row, r) => [...row].forEach((c, i) => expect(rows[r]![i * pitch] === 'o').toBe(c === 'o')));
      }
    }
  });

  it('keeps lowercase and the German letters on the capital bitmaps', () => {
    expect(bitmapFor(97)).toEqual(bitmapFor(65));
    expect(bitmapFor(228)).toEqual(bitmapFor(65));
  });

  it('the small font is one row and has every required code point', () => {
    const font = parseFig(plainFont());
    expect(font.height).toBe(1);
    expect(font.chars.size).toBe(REQUIRED.length);
    expect(font.chars.get(78)!.lines[0]).toBe('N ');
    expect(font.chars.get(64)!.lines[0]).toBe('* ');
  });

  it('measures strings the way the parsed fonts lay them out', () => {
    for (const pitch of [1, 2] as const) {
      const font = parseFig(bulbFont(pitch));
      const sum = [...'GOLD 7'].reduce((n, c) => n + font.chars.get(c.charCodeAt(0))!.width, 0);
      expect(bulbCols('GOLD 7', pitch)).toBe(sum);
    }
    expect(plainCols('A B')).toBe(2 + 3 + 2);
  });
});

describe('cleanTitle', () => {
  it('upper-cases, drops what the sign cannot show and caps the length', () => {
    expect(cleanTitle("  the last reel <3 ")).toBe('THE LAST REEL 3 ');
    expect(cleanTitle('a'.repeat(60))).toHaveLength(40);
    expect(cleanTitle("Ben's  Bar & Grill!")).toBe("BEN'S BAR & GRILL!");
  });
});

const measure: Measure = (tier, s) => (tier === 'large' ? bulbCols(s, 2) : tier === 'compact' ? bulbCols(s, 1) : plainCols(s));

describe('fitTitle', () => {
  it('uses the large font for a short title', () => {
    const plan = fitTitle('FIT', 80, 20, measure);
    expect(plan.tier).toBe('large');
    expect(plan.wrapped).toBe(false);
    expect(plan.lines).toHaveLength(1);
  });

  it('wraps a long title by word in the large font when the rows allow', () => {
    const plan = fitTitle('THE LAST REEL', 60, 30, measure);
    expect(plan.tier).toBe('large');
    expect(plan.wrapped).toBe(true);
    expect(plan.lines.map((l) => l.text)).toEqual(['THE', 'LAST', 'REEL']);
    for (const l of plan.lines) expect(l.cols).toBeLessThanOrEqual(60);
    expect(plan.rows).toBe(3 * 7 + 2);
    // Each line remembers where it starts in the whole title, so the spell pattern keeps counting.
    expect(plan.lines.map((l) => l.start)).toEqual([0, 4, 9]);
  });

  it('drops to compact bulbs when the wrapped large lines would not fit the rows', () => {
    const plan = fitTitle('THE LAST REEL', 80, 16, measure);
    expect(plan.tier).toBe('compact');
    expect(plan.rows).toBeLessThanOrEqual(16);
  });

  it('falls to the small font when even one word is too wide for the bulbs', () => {
    const plan = fitTitle('EXTRAORDINARY', 40, 30, measure);
    expect(plan.tier).toBe('small');
    expect(plan.lines).toHaveLength(1);
  });

  it('wraps the small font by character when one word is wider than the sign', () => {
    const plan = fitTitle('SUPERCALIFRAGILISTICEXPIALIDOCIOUS', 30, 30, measure);
    expect(plan.tier).toBe('small');
    expect(plan.lines.length).toBeGreaterThan(1);
    for (const l of plan.lines) expect(l.cols).toBeLessThanOrEqual(30);
    expect(plan.lines.map((l) => l.text).join('')).toBe('SUPERCALIFRAGILISTICEXPIALIDOCIOUS');
  });
});

describe('layoutSign', () => {
  it('keeps the lettering box and the ring inside the panel', () => {
    for (const [cols, rows] of [[37, 35], [62, 36], [85, 51], [39, 64]] as const) {
      const L = layoutSign(cols, rows, 6);
      expect(L.cx0).toBeGreaterThan(L.x0);
      expect(L.cx1).toBeLessThan(L.x1);
      expect(L.titleRows).toBeGreaterThan(0);
      for (const r of L.ring) {
        expect(r.x).toBeGreaterThan(L.x0);
        expect(r.x).toBeLessThan(L.x1);
        expect(r.y).toBeGreaterThan(L.y0);
        expect(r.y).toBeLessThan(L.y1);
      }
      expect(L.y1).toBeLessThan(rows - 6 + 1);
    }
  });
});

const cell = (over: Partial<BulbCell> = {}): BulbCell => ({ inputIndex: 0, lineIndex: 0, subRow: 3, subCol: 4, col: 10, row: 3, ...over });
const envFor = (text: string, time: number, age: number): PatternEnv => ({ time, age, pitch: 2, ...spellRanks(text) });

describe('patterns', () => {
  it('spell lights letters one after another and holds the word', () => {
    const text = 'GOLD';
    const first = (age: number, i: number): number => bulbLevel('spell', cell({ inputIndex: i }), envFor(text, age, age));
    expect(first(0.05, 0)).toBeGreaterThan(0);
    expect(first(0.05, 3)).toBe(0);
    expect(first(1.5, 3)).toBeGreaterThan(0.5);
    // Holding: every letter lit once the last has had its turn, before the dark beat.
    for (let i = 0; i < 4; i++) expect(first(2.4, i)).toBeGreaterThan(0.5);
    const cycle = spellCycle(4);
    expect(first(cycle - 0.1, 0)).toBe(0);
    // Then it starts over.
    expect(first(cycle + 0.05, 0)).toBeGreaterThan(0);
    expect(first(cycle + 0.05, 3)).toBe(0);
  });

  it('spell does not spend a step on spaces', () => {
    expect(spellRanks('A B').ranks).toEqual([0, 1, 1]);
    expect(spellRanks('A B').letters).toBe(2);
  });

  it('every pattern stays in range and chase actually moves', () => {
    for (const p of ['chase', 'sparkle', 'wave', 'flash', 'spell'] as const) {
      for (let i = 0; i < 200; i++) {
        const v = bulbLevel(p, cell({ inputIndex: i % 5, col: i, subCol: (i * 2) % 10, row: i % 7 }), envFor('GOLDEN', i * 0.13, i * 0.13));
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1.6);
      }
    }
    const at = (time: number): number => bulbLevel('chase', cell(), envFor('X', time, time));
    expect(new Set([0, 0.1, 0.2, 0.3, 0.4, 0.5].map(at)).size).toBeGreaterThan(1);
  });

  it('hash3 is stable and in [0, 1)', () => {
    expect(hash3(1, 2, 3)).toBe(hash3(1, 2, 3));
    expect(hash3(1, 2, 3)).not.toBe(hash3(3, 2, 1));
    for (let i = 0; i < 100; i++) expect(hash3(i, i * 3, 9)).toBeLessThan(1);
  });

  it('a tapped bulb pops, stutters and stays dark', () => {
    expect(bulbHealth(undefined, 5)).toBe(1);
    expect(bulbHealth(5, 5.01)).toBeGreaterThan(1);
    const stutter = Array.from({ length: 40 }, (_, i) => bulbHealth(5, 5.1 + i * 0.02));
    expect(stutter.some((v) => v === 0)).toBe(true);
    expect(stutter.some((v) => v > 0)).toBe(true);
    expect(bulbHealth(5, 6.2)).toBe(0);
  });

  it('colours go black when dark, white-hot above 1, and red and white alternate', () => {
    expect(bulbColor('warm', cell(), 2, 0)).toEqual([0, 0, 0]);
    const hot = bulbColor('pink', cell(), 2, 1.5);
    expect(hot[1]).toBeGreaterThan(bulbColor('pink', cell(), 2, 1)[1]);
    const a = bulbColor('redwhite', cell({ subCol: 0, subRow: 0 }), 2, 1);
    const b = bulbColor('redwhite', cell({ subCol: 2, subRow: 0 }), 2, 1);
    expect(a).not.toEqual(b);
  });
});
