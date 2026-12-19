// Spring Type's pure word placement: targets per alignment, balanced width, tracking
import './pretext-stub.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { layoutWithLines, measureLineStats, prepare, prepareWithSegments } from '@chenglou/pretext';
import { balancedWidth, wordTargets } from '../packages/pretext/examples/spring-type/targets.ts';
import { resetPretext } from './pretext-stub.ts';

const FONT = '16px Test';
const TEXT = 'Water takes the shape of whatever will have it and moves on without complaint through every bend';

beforeEach(resetPretext);

describe('wordTargets', () => {
  it('places left-aligned words at the sum of the preceding advances', () => {
    const p = prepareWithSegments(TEXT, FONT, { letterSpacing: 1 });
    const { words } = wordTargets(p, 200, 24, 'left', 1);
    const adv = (i: number): number => p.widths[i]! + 1;
    for (const w of words) {
      const first = words.find((o) => o.y === w.y)!;
      let x = 0;
      for (let i = first.seg; i < w.seg; i++) x += adv(i);
      expect(w.x).toBeCloseTo(x, 5);
    }
    expect(words[0]!.x).toBe(0);
  });

  it('centres each line on the line width', () => {
    const p = prepareWithSegments(TEXT, FONT);
    const { lines } = layoutWithLines(p, 200, 24);
    const { words } = wordTargets(p, 200, 24, 'center', 0);
    lines.forEach((line, row) => {
      const first = words.find((w) => w.y === row * 24)!;
      expect(first.x).toBeCloseTo((200 - line.width) / 2, 5);
    });
  });

  it('ends every justified line but the last at the column width', () => {
    const p = prepareWithSegments(TEXT, FONT);
    const { words, height } = wordTargets(p, 200, 24, 'justify', 0);
    const rows = height / 24;
    expect(rows).toBeGreaterThan(2);
    for (let row = 0; row < rows - 1; row++) {
      const last = words.filter((w) => w.y === row * 24).at(-1)!;
      expect(last.x + p.widths[last.seg]!).toBeGreaterThan(199.5);
      expect(last.x + p.widths[last.seg]!).toBeLessThan(200.5);
    }
  });

  it('shifts each word by the extra tracking per segment before it', () => {
    const text = 'a b c d';
    const plain = prepareWithSegments(text, FONT);
    const spaced = prepareWithSegments(text, FONT, { letterSpacing: 2 });
    const a = wordTargets(plain, 400, 24, 'left', 0).words;
    const b = wordTargets(spaced, 400, 24, 'left', 2).words;
    b.forEach((w, k) => {
      const before = w.seg;
      expect(w.x - a[k]!.x).toBeCloseTo(2 * before, 5);
    });
  });
});

describe('balancedWidth', () => {
  it('keeps the line count and never exceeds the maximum', () => {
    const p = prepare(TEXT, FONT);
    const w = balancedWidth(p, 220);
    expect(w).toBeLessThanOrEqual(220);
    expect(measureLineStats(p, w).lineCount).toBe(measureLineStats(p, 220).lineCount);
    expect(measureLineStats(p, w - 1).lineCount).toBeGreaterThan(measureLineStats(p, 220).lineCount - 1);
  });
});
