// Tests the finder of ternaries whose two branches are the same code
import { describe, expect, it } from 'vitest';
import { sameBranches } from './same-branches.ts';

const lines = (src: string): number[] => sameBranches('main.ts', src);

describe('sameBranches', () => {
  it.each([
    'const y = small ? 0 : 0;',
    'const y = 8 + (cell > 0 ? 0 : 0);',
    'draw(inf ? [] : []);',
    "const s = small ? '12px' : '12px';",
    'const y = a ? (b + 1) : b + 1;',
    'const y = a\n  ? { l: 0, r: 0 }\n  : { l: 0, r: 0 };',
    'const y = a ? 1 : b ? 2 : 2;',
    'const y = a ? (b ? 2 : 2) : 1;',
  ])('finds %j', (src) => {
    expect(lines(src)).toHaveLength(1);
  });

  it.each([
    'const y = small ? 0 : 1;',
    'const y = small ? 1 : 10;',
    "const s = small ? ' · ' : '   ·   ';",
    "const s = 'x ? 0 : 0';",
    '// x ? 0 : 0\nconst y = 1;',
    'const y = a?.b ?? c;',
    'type T = A extends B ? 0 : 0;',
  ])('passes %j', (src) => {
    expect(lines(src)).toEqual([]);
  });

  it('reports the line of each one', () => {
    expect(lines('const a = 1;\nconst b = x ? 2 : 2;\n\nconst c = x ? a : a;')).toEqual([2, 4]);
  });

  it('skips CSS and refuses a file it cannot parse', () => {
    expect(sameBranches('style.css', 'a ? 0 : 0')).toEqual([]);
    expect(() => lines('const = x ? 0 : 0;')).toThrow(/cannot parse main\.ts/);
  });
});
