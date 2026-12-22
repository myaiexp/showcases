// packedWrites: which comma expressions count as hiding state changes
import { describe, expect, it } from 'vitest';
import { packedWrites } from './packed-writes.ts';

const lines = (src: string): number[] => packedWrites('main.ts', src);

describe('packedWrites', () => {
  it.each([
    ['an arrow body', 'const f = (v) => ((a = v), (b = 0), draw());'],
    ['a call between the writes', 'const f = () => ((a = 1), draw(), (b = 2));'],
    ['an if body', 'if (x) ((a = 0), restart(), (b = 1));'],
    ['a bare statement', 'a = 1, b = 2;'],
    ['updates', 'const f = () => (i++, --j);'],
    ['a member, an index and a compound write', 'const f = () => (go(), (p.x = 1), (q[i]!.y += 2));'],
    ['destructuring', 'const f = () => ((n = 1), ([a, b] = [b, a]));'],
    ['a nested comma expression', 'const f = () => ((a = 1), (go(), (b = 2)));'],
    ['void', 'const f = () => void ((a = 1), (b = 2));'],
  ])('finds %s', (_name, src) => {
    expect(lines(src)).toEqual([1]);
  });

  it('gives the line of each', () => {
    expect(lines('let a, b;\nconst f = () => ((a = 1), (b = 2));\n\nconst g = () => ((a = 3), (b = 4));')).toEqual([2, 4]);
  });

  it.each([
    ['one write and a redraw', 'const f = (v) => ((a = v), draw());'],
    ['a for header', 'for (i = 0, j = 9; i < j; i++, j--) draw();'],
    ['a declaration list', 'let a = 1, b = 2;'],
    ['arguments', 'f((a = 1), (b = 2));'],
    ['a block body', 'const f = () => { a = 1; b = 2; };'],
    ['writes inside a callback of a call', 'const f = () => (go(() => { a = 1; b = 2; }), (c = 3));'],
  ])('allows %s', (_name, src) => {
    expect(lines(src)).toEqual([]);
  });

  it('skips CSS, which packageSources lists beside the TypeScript', () => {
    const css = 'a { color: red, b = 2 }';
    expect(() => lines(css)).toThrow(/cannot parse/); // reaches the parser as TypeScript
    expect(packedWrites('style.css', css)).toEqual([]);
  });

  it('throws on source it cannot parse', () => {
    expect(() => lines('const f = () => ((a = 1), (b = ;')).toThrow(/cannot parse main\.ts/);
  });
});
