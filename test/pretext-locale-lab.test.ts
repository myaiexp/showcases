// Locale Lab's fitting policies: outcome per policy at a wide and a narrow width
import './pretext-stub.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { measureNaturalWidth, prepare, prepareWithSegments } from '@chenglou/pretext';
import { prepareRichInline } from '@chenglou/pretext/rich-inline';
import { badgeRows, balanceTitle, clampLines, fitButton, ladderTexts, middleTruncate, type Sized } from '../packages/pretext/examples/locale-lab/fit.ts';
import { prepareAll } from '../packages/pretext/examples/locale-lab/handles.ts';
import { LANGS, SPECS } from '../packages/pretext/examples/locale-lab/spec.ts';
import { resetPretext } from './pretext-stub.ts';

const font = (px: number): string => `${px}px X`;
beforeEach(resetPretext);

const sizes = (text: string): Sized[] =>
  [15, 14, 13, 12, 11].map((px) => ({ px, p: prepareWithSegments(text, font(px)), ellW: measureNaturalWidth(prepare('…', font(px))) }));

describe('fitButton', () => {
  const text = 'Add to calendar';
  it('fits at the first size when it is wide enough', () => {
    const r = fitButton(sizes(text), text, 400);
    expect(r).toMatchObject({ outcome: 'fits', px: 15, lines: [text] });
  });
  it('shrinks until it fits on one line', () => {
    // 15 chars (14 letters + 2 spaces counted at 0.25): width = (13 * 0.5 + 2 * 0.25) * px = 7 * px.
    const r = fitButton(sizes(text), text, 7 * 13 + 0.1);
    expect(r.outcome).toBe('shrunk');
    expect(r.px).toBe(13);
    expect(r.width).toBeLessThanOrEqual(7 * 13 + 0.1);
  });
  it('wraps onto two lines at the floor, then clamps', () => {
    const wrapped = fitButton(sizes(text), text, 50);
    expect(wrapped).toMatchObject({ outcome: 'wrapped', px: 11 });
    expect(wrapped.lines).toHaveLength(2);
    const clamped = fitButton(sizes(text), text, 20);
    expect(clamped.outcome).toBe('clamped');
    expect(clamped.lines).toHaveLength(2);
    expect(clamped.lines[1]!.endsWith('…')).toBe(true);
  });
});

describe('middleTruncate', () => {
  const text = 'Benutzerkonto';
  const rungs = ladderTexts(text).map((t) => ({ text: t, p: prepare(t, font(12)) }));
  it('keeps the whole text when it fits', () => {
    expect(middleTruncate(rungs, 200, 12)).toMatchObject({ outcome: 'fits', lines: [text] });
  });
  it('keeps both ends and stays within the width', () => {
    const r = middleTruncate(rungs, 50, 12);
    expect(r.outcome).toBe('truncated');
    const t = r.lines[0]!;
    expect(t.startsWith('B')).toBe(true);
    expect(t.endsWith('o')).toBe(true);
    expect(t).toContain('…');
    expect(measureNaturalWidth(prepare(t, font(12)))).toBeLessThanOrEqual(50);
    // The next longer candidate does not fit.
    const i = rungs.findIndex((x) => x.text === t);
    expect(measureNaturalWidth(rungs[i - 1]!.p)).toBeGreaterThan(50);
  });
});

describe('clampLines', () => {
  const text = 'Leave the harbour at sunset and wake up in the old town with breakfast included in the fare';
  const p = prepareWithSegments(text, font(14));
  const ellW = measureNaturalWidth(prepare('…', font(14)));
  it('shows everything when it fits the line budget', () => {
    expect(clampLines(p, 2000, 3, ellW)).toMatchObject({ clipped: false, lines: [text] });
  });
  it('ends the last line with an ellipsis within the width', () => {
    const r = clampLines(p, 180, 3, ellW);
    expect(r.clipped).toBe(true);
    expect(r.lines).toHaveLength(3);
    const last = r.lines[2]!;
    expect(last.endsWith('…')).toBe(true);
    expect(measureNaturalWidth(prepare(last, font(14)))).toBeLessThanOrEqual(180);
  });
});

describe('balanceTitle', () => {
  const p = prepareWithSegments('Night ferry from Helsinki to Tallinn', font(22));
  const ellW = measureNaturalWidth(prepare('…', font(22)));
  it('keeps one line when it fits', () => {
    expect(balanceTitle(p, 1000, 3, ellW, 22).outcome).toBe('fits');
  });
  it('balances a wrapped title to a narrower block with the same line count', () => {
    const r = balanceTitle(p, 300, 3, ellW, 22);
    expect(r.outcome).toBe('wrapped');
    expect(r.lines.length).toBeGreaterThan(1);
    expect(r.width).toBeLessThanOrEqual(300);
  });
  it('clamps beyond the line budget', () => {
    expect(balanceTitle(p, 90, 3, ellW, 22).outcome).toBe('clamped');
  });
});

describe('badgeRows', () => {
  const items = ['Night crossing', 'Cabin B214', 'Free changes'].flatMap((t, i) => [
    ...(i ? [{ width: 6 }] : []),
    { text: t, font: font(12), break: 'never' as const, extraWidth: 18 },
  ]);
  const p = prepareRichInline(items);
  it('puts all chips on one row when wide', () => {
    expect(badgeRows(p, 1000, 12).rows).toHaveLength(1);
  });
  it('wraps to more rows when narrow, never splitting a chip', () => {
    const r = badgeRows(p, 150, 12);
    expect(r.outcome).toBe('wrapped');
    expect(r.rows!.length).toBeGreaterThan(1);
    expect(r.rows!.flat().filter((f) => f.text !== '').map((f) => f.text)).toEqual(['Night crossing', 'Cabin B214', 'Free changes']);
  });
});

describe('prepareAll', () => {
  it('prepares every string in every language and checks all of them', () => {
    const store = prepareAll();
    expect(store.count).toBe(SPECS.length * LANGS.length);
    for (const { code } of LANGS) {
      const fits = store.fitAll(code, 340);
      expect(Object.keys(fits)).toHaveLength(SPECS.length);
    }
  });
});
