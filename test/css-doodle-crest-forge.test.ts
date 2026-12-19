// Crest forge: the name cleaning, the seed a name gives and the shape of the generated doodle code
import { describe, expect, it } from 'vitest';
import {
  CHARGES,
  cleanName,
  crestCode,
  DIVISIONS,
  MAX_NAME,
  mottoSize,
  PLACES,
  seedOf,
  TINCTURES,
  tincture,
} from '../packages/css-doodle/examples/crest-forge/crest.ts';

describe('cleanName', () => {
  it('keeps letters, digits, spaces, hyphens and apostrophes', () => {
    expect(cleanName("  Anne-Marie  O'Brien ")).toBe('Anne-Marie O\u2019Brien');
    expect(cleanName('Ægir Þórsson')).toBe('Ægir Þórsson');
  });
  it('drops everything that could break css-doodle code', () => {
    expect(cleanName('a;b(c){d}@e"f`g,h:i/j\\k')).toBe('abcdefghijk');
    expect(cleanName('<svg onload=x>')).toBe('svg onloadx');
  });
  it('caps the length and never ends on a space', () => {
    const long = cleanName('abcdefghij klmnopqrstuvwxyz');
    expect(long.length).toBeLessThanOrEqual(MAX_NAME);
    expect(long.endsWith(' ')).toBe(false);
  });
});

describe('hostile names', () => {
  const hostile = ["D'Arcy", "O'Neil-Smith", 'a"b', 'x;y{z}(w)@v$u`t', "'; } background: red; @shape(", '\u201cquoted\u201d'];
  it('never put a quote, brace, semicolon, paren, @, $ or backtick of their own into the code', () => {
    for (const n of hostile) {
      const text = cleanName(n);
      expect(text).not.toMatch(/["'`;{}()@$]/);
      const code = crestCode(n);
      expect(code).toContain('shape#sh');
      expect(code).toContain('textPath');
      expect(code).toContain(`content: ${text};`);
      expect(code.split("'").length).toBe(crestCode('Ada').split("'").length);
    }
  });
});

describe('seedOf', () => {
  it('gives one seed to one name, whatever its case or spacing', () => {
    expect(seedOf('Ada  Lovelace')).toBe(seedOf(' ada lovelace '));
    expect(seedOf('Ada')).not.toBe(seedOf('Adam'));
  });
  it('has a seed for an empty field and a new one per variant', () => {
    expect(seedOf('')).toBe('hartwell');
    expect(seedOf('Ada', 1)).not.toBe(seedOf('Ada'));
    expect(seedOf('Ada', 1)).toBe(seedOf('ADA', 1));
  });
});

describe('crestCode', () => {
  it('is deterministic and puts the name in as the seed, not as a random choice', () => {
    expect(crestCode('Ada')).toBe(crestCode('Ada'));
    expect(crestCode('Ada')).toContain('@seed: ada;');
    expect(crestCode('Ada')).not.toBe(crestCode('Eve'));
  });
  it('keeps the same picks for every name: only the seed and the ribbon change', () => {
    const strip = (c: string, name: string): string =>
      c.replace(/@seed:[^;]*;/, '').replace(/font-size: [\d.]+;/, '').replace(`content: ${name};`, '');
    expect(strip(crestCode('Ada'), 'Ada')).toBe(strip(crestCode('Ada Lovelace'), 'Ada Lovelace'));
  });
  it('draws every division and every charge from seeded picks', () => {
    const code = crestCode('Ada');
    expect(code).toContain(`--div: @p(${DIVISIONS.map((_, i) => i).join(', ')})`);
    for (let k = 0; k < DIVISIONS.length; k++) expect(code).toContain(`@match(div == ${k})`);
    for (let t = 0; t < CHARGES.length; t++) for (const n of [1, 2, 3]) expect(code).toContain(`@match(ct == ${t} && cn == ${n})`);
    expect(code).toContain('textPath');
    expect(code).not.toMatch(/Math\.random/);
  });
  it('has balanced brackets for any name', () => {
    for (const name of ['', 'Ada', "O'Brien", 'Zephyrine Montgomery']) {
      const code = crestCode(name);
      for (const [o, c] of [['{', '}'], ['(', ')']] as const) expect(code.split(o).length).toBe(code.split(c).length);
    }
  });
});

describe('heraldry tables', () => {
  it('has a metal and a colour on either side of the rule of tincture', () => {
    const metals = TINCTURES.filter((t) => t.metal).length;
    expect(metals).toBe(2);
    expect(TINCTURES.slice(0, metals).every((t) => t.metal)).toBe(true);
    // `ib` is a metal exactly when `ia` is a colour: the generated code splits at that index.
    expect(crestCode('x')).toContain(`--ib: @match(ia < ${metals}, @p(`);
  });
  it('maps an index to a colour with a final fallback', () => {
    expect(tincture('v')).toContain('v == 0, #e2b53e');
    expect(tincture('v').endsWith(`, ${TINCTURES[TINCTURES.length - 1]!.hex})`)).toBe(true);
  });
  it('places one, two or three charges inside the shield', () => {
    expect(PLACES.map((p) => p.length)).toEqual([1, 2, 3]);
    for (const p of PLACES.flat()) expect(Math.abs(p.x) + p.s).toBeLessThan(0.9);
  });
  it('sets a longer name smaller, within bounds', () => {
    expect(mottoSize('Al')).toBeGreaterThan(mottoSize('Zephyrine Montgomery'));
    expect(mottoSize('x'.repeat(40))).toBeGreaterThanOrEqual(0.082);
  });
});
