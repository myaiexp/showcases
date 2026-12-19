import { describe, expect, it } from 'vitest';
import { cellsOf, cleanLine, fitSize, MAX_LINE, tokens, uniqueId, wallCode } from '../packages/css-doodle/examples/type-wall/wall.ts';

describe('type-wall cleanLine', () => {
  it('collapses whitespace, strips control characters and caps the length', () => {
    expect(cleanLine('  hi \n\t there\u0000 ')).toBe('hi there');
    expect([...cleanLine('x'.repeat(100))]).toHaveLength(MAX_LINE);
    expect(cleanLine('   ')).toBe('');
  });
});

describe('type-wall tokens', () => {
  it('cuts long words into chunks and marks where a space follows', () => {
    const t = tokens('go abcdefghijklmnop');
    expect(t.map((x) => x.text)).toEqual(['go', 'abcdefgh', 'ijklmnop']);
    expect(t.map((x) => x.space)).toEqual([true, false, true]);
  });
});

describe('type-wall fitSize', () => {
  it('shrinks as the line grows or the box narrows', () => {
    expect(fitSize('Hi', 1000, 500)).toBeGreaterThan(fitSize('Say it loud and clear', 1000, 500));
    expect(fitSize('Say it loud', 390, 300)).toBeLessThan(fitSize('Say it loud', 1000, 300));
  });
  it('is bounded and survives an empty line', () => {
    expect(fitSize('', 300, 300)).toBe(18);
    expect(fitSize('a', 5000, 5000)).toBeLessThanOrEqual(200);
  });
});

describe('type-wall ids and code', () => {
  it('makes a fresh id per call and a selector from it', () => {
    expect(uniqueId()).not.toBe(uniqueId());
    expect(cellsOf('tw-x')).toBe('#tw-x .w::letters');
  });
  it('keeps typed text out of the doodle code (it is static)', () => {
    expect(wallCode()).toBe(wallCode());
  });
});

describe('type-wall fitSize widest chunk', () => {
  it('never picks a size where one chunk is wider than the box', () => {
    const size = fitSize('abcdefgh', 300, 900);
    expect(size * 8 * 0.9).toBeLessThanOrEqual(300);
  });
});
