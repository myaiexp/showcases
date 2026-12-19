// Messenger's pure maths: items, bubble sizes, composer height, offsets and the generator
import './pretext-stub.ts';
import { layout, prepare } from '@chenglou/pretext';
import { layoutNextRichInlineLineRange, materializeRichInlineLineRange, prepareRichInline } from '@chenglou/pretext/rich-inline';
import { beforeEach, describe, expect, it } from 'vitest';
import { EMOJI } from '../packages/pretext/examples/messenger/emoji.ts';
import { bubbleSize, composerHeight, Offsets, toItems, type Fonts } from '../packages/pretext/examples/messenger/measure.ts';
import { findHits } from '../packages/pretext/examples/messenger/search.ts';
import { generateThread } from '../packages/pretext/examples/messenger/thread.ts';
import { resetPretext } from './pretext-stub.ts';

const fonts: Fonts = { text: '400 15px X', bold: '600 15px X', chip: '600 13px X', chipPad: 12, emoji: 18 };
const pad = { x: 12, y: 8 };

beforeEach(resetPretext);

describe('toItems', () => {
  it('makes chips never-breaking with padding, emoji boxes and bold items', () => {
    const items = toItems('hi @Mara see #route :anchor: **now** :nope:', fonts);
    expect(items[1]).toEqual({ text: '@Mara', font: fonts.chip, break: 'never', extraWidth: 12 });
    expect(items[3]).toEqual({ text: '#route', font: fonts.chip, break: 'never', extraWidth: 12 });
    expect(items).toContainEqual({ width: 18 });
    expect(items).toContainEqual({ text: 'now', font: fonts.bold });
    expect('anchor' in EMOJI).toBe(true);
    // An unknown :code: stays text.
    expect(items[items.length - 1]).toEqual({ text: ' :nope:', font: fonts.text });
  });
});

describe('bubbleSize', () => {
  it('shrink-wraps a short message to one line', () => {
    const p = prepareRichInline(toItems('ok', fonts));
    const b = bubbleSize(p, 300, 21, pad);
    expect(b.lines).toBe(1);
    expect(b.width).toBeLessThan(300 + 2 * pad.x);
    expect(b.height).toBe(21 + 2 * pad.y);
  });
  it('takes the full width when a long word wraps', () => {
    const p = prepareRichInline(toItems('a'.repeat(25), fonts)); // 7.5px a letter: 75px holds ten
    const b = bubbleSize(p, 75, 21, pad);
    expect(b.width).toBe(75 + 2 * pad.x);
    expect(b.lines).toBe(3);
  });
  it('never splits a mention across lines', () => {
    const p = prepareRichInline(toItems('aaaa bbbb cccc dddd @Pekka eeee', fonts));
    let cursor;
    for (;;) {
      const range = layoutNextRichInlineLineRange(p, 110, cursor);
      if (!range) break;
      const line = materializeRichInlineLineRange(p, range);
      const chips = line.fragments.filter((f) => f.itemIndex === 1);
      for (const f of chips) expect(f.text).toBe('@Pekka');
      cursor = line.end;
    }
  });
});

describe('Offsets', () => {
  it('finds the message holding y, at boundaries too', () => {
    const o = new Offsets();
    [10, 20, 30].forEach((h) => o.push(h));
    expect(o.total).toBe(60);
    expect([0, 9.9, 10, 29.9, 30, 59.9, 60, 99].map((y) => o.indexAt(y))).toEqual([0, 0, 1, 1, 2, 2, 2, 2]);
    expect(o.indexAt(-5)).toBe(0);
  });
  it('shifts every top by the prepended sum', () => {
    const o = new Offsets();
    [10, 20, 30].forEach((h) => o.push(h));
    const before = [0, 1, 2].map((i) => o.top(i));
    o.prepend([5, 7]);
    expect([2, 3, 4].map((i) => o.top(i))).toEqual(before.map((t) => t + 12));
    expect(o.total).toBe(72);
    o.set(0, 15);
    expect(o.top(2)).toBe(22);
    expect(o.indexAt(15)).toBe(1);
  });
});

describe('composerHeight', () => {
  const font = '15px X';
  const lh = 21;
  const lines = (t: string): number => layout(prepare(t, font, { whiteSpace: 'pre-wrap' }), 200, lh).lineCount;
  it('is one line more for an empty text or a trailing newline', () => {
    expect(composerHeight('', font, 200, lh, 6).height).toBe((lines('') + 1) * lh);
    expect(composerHeight('a\n', font, 200, lh, 6).height).toBe((lines('a\n') + 1) * lh);
    expect(composerHeight('a\nb', font, 200, lh, 6)).toEqual({ height: 2 * lh, scroll: false });
  });
  it('caps a ten-line text and scrolls', () => {
    const t = Array.from({ length: 10 }, (_, i) => `line ${i}`).join('\n');
    expect(composerHeight(t, font, 200, lh, 6)).toEqual({ height: 6 * lh, scroll: true });
  });
});

describe('thread and search', () => {
  it('generates plausible, deterministic, time-ordered messages of varied length', () => {
    const now = Date.UTC(2026, 11, 19, 12);
    const a = generateThread(5000, 7, now);
    expect(a).toHaveLength(5000);
    expect(generateThread(5000, 7, now)[1234]!.text).toBe(a[1234]!.text);
    for (let i = 1; i < a.length; i++) expect(a[i]!.ts).toBeGreaterThanOrEqual(a[i - 1]!.ts);
    expect(a[4999]!.ts).toBeLessThanOrEqual(now);
    const lens = a.map((m) => m.text.length);
    expect(Math.min(...lens)).toBeLessThan(8);
    expect(Math.max(...lens)).toBeGreaterThan(150);
    expect(a.every((m) => m.text.trim() === m.text && m.text.length > 0)).toBe(true);
  });
  it('finds hits in oldest-first order', () => {
    const msgs = generateThread(200, 3, Date.now(), 5);
    const hits = findHits(msgs, 'WIND');
    expect(hits.length).toBeGreaterThan(0);
    expect([...hits].sort((x, y) => x - y)).toEqual(hits);
    for (const i of hits) expect(msgs[i]!.text.toLowerCase()).toContain('wind');
    expect(findHits(msgs, '  ')).toEqual([]);
  });
});
