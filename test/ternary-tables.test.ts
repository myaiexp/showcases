// Tests the finder of ternary chains that look a string up in a table
import { describe, expect, it } from 'vitest';
import { ternaryTables } from './ternary-tables.ts';

const lines = (src: string): number[] => ternaryTables('main.ts', src);

describe('ternaryTables', () => {
  it.each([
    "const y = m === 'a' ? 1 : m === 'b' ? 2 : m === 'c' ? 3 : 4;",
    "const y =\n  m === 'a' ? 1\n  : m === 'b' ? 2\n  : m === 'c' ? 3\n  : 4;",
    "const y = m === 'a' ? 1 : (m === 'b' ? 2 : (m === 'c' ? 3 : 4));",
    "const y = 'a' === m ? 1 : 'b' === m ? 2 : m == `c` ? 3 : 4;",
    "const y = n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : a / b;",
    "const y = m === 'a' ? 1 : m === 'b' || m === 'c' ? 2 : m === 'd' ? 3 : 4;",
    "const y = m === 'a' ? 1 : fast ? 0 : m === 'b' ? 2 : m === 'c' ? 3 : 4;",
    "const y = on ? (m === 'a' ? 1 : m === 'b' ? 2 : m === 'c' ? 3 : 4) : 0;",
  ])('finds %j', (src) => {
    expect(lines(src)).toHaveLength(1);
  });

  it.each([
    "const y = m === 'a' ? 1 : m === 'b' ? 2 : 3;",
    "const y = m === 'a' ? 1 : n === 'b' ? 2 : o === 'c' ? 3 : 4;",
    "const y = m === 'a' ? 1 : m === 'b' && on ? 2 : m === 'c' && on ? 3 : 4;",
    'const y = v > 3 ? 1 : v > 2 ? 2 : v > 1 ? 3 : 4;',
    "const y = m === 'a' ? 1 : 2, z = m === 'b' ? 1 : 2, w = m === 'c' ? 1 : 2;",
    "// m === 'a' ? 1 : m === 'b' ? 2 : m === 'c' ? 3 : 4\nconst y = 1;",
  ])('passes %j', (src) => {
    expect(lines(src)).toEqual([]);
  });

  it('reports the line each chain starts on, once per chain', () => {
    const chain = "m === 'a' ? 1 : m === 'b' ? 2 : m === 'c' ? 3 : m === 'd' ? 4 : 5";
    expect(lines(`const a = 1;\nconst b = ${chain};\n\nconst c = ${chain};`)).toEqual([2, 4]);
  });

  it('skips CSS and refuses a file it cannot parse', () => {
    const chain = "m === 'a' ? 1 : m === 'b' ? 2 : m === 'c' ? 3 : 4";
    expect(ternaryTables('style.css', chain)).toEqual([]);
    expect(() => lines(`const = ${chain};`)).toThrow(/cannot parse main\.ts/);
  });
});
