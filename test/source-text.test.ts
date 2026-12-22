// Tests for the source-scanning helpers: comment stripping and literal blanking
import { describe, expect, it } from 'vitest';
import { blankLiterals, stripCComments, stripComments } from './source-text.ts';

describe('stripComments', () => {
  it('removes line and block comments, keeping the newline after a line comment', () => {
    expect(stripComments('a(); // one\n/* two\n */b();')).toBe('a(); \nb();');
  });

  it.each([
    ['a quote in a regex', String.raw`s.replace(/'/g, ''); const u = 'https://x.example/a.png';`],
    ['a quote in a character class', String.raw`s.replace(/['\u2018\u2019]/g, ''); const u = 'https://x.example/a.png';`],
    ['a slash in a character class', String.raw`const r = /[/'"]/; const u = 'https://x.example/a.png';`],
    ['an escaped slash in a regex', String.raw`const r = /https?:\/\//; f(r);`],
    ['a regex after a closing parenthesis', String.raw`if (x) /'/.test(y); const u = 'https://x.example/a.png';`],
    ['division', `const r = a / b / c; const u = 'https://x.example/a.png';`],
    ['// inside each kind of string', 'f("a//b", \'c//d\', `e//f`);'],
    ['/* inside a string', `glob('data/*'); glob('more/*/x');`],
    ['escaped quotes', String.raw`f('it\'s // here', "a \" // b");`],
    ['nested template literals', 'f(`a ${g(`b // ${c} \' // d`)} // e`); const u = "https://x.example";'],
  ])('leaves %s intact', (_name, src) => {
    expect(stripComments(src)).toBe(src);
  });

  it('removes a comment that follows a regex holding a quote', () => {
    expect(stripComments(`s.replace(/'/g, ''); // it's gone`)).toBe(`s.replace(/'/g, ''); `);
  });

  it('removes a comment inside a template expression, not in its text', () => {
    expect(stripComments('f(`/* css */ ${a /* code */}`);')).toBe('f(`/* css */ ${a }`);');
  });

  it('cuts at the right place after characters outside the BMP', () => {
    expect(stripComments(`const a = '😀é'; // tail\nb();`)).toBe(`const a = '😀é'; \nb();`);
  });

  it('refuses source it cannot parse instead of passing it to a guard half read', () => {
    expect(() => stripComments(`const a = 'open`)).toThrow(/parse/);
  });
});

describe('blankLiterals', () => {
  const kept = (src: string): string => blankLiterals(src).replace(/\s+/g, '');

  it('keeps the length, so offsets match the source', () => {
    const src = 'f("}", /[)]/, `(${x}`, 12);';
    expect(blankLiterals(src)).toHaveLength(src.length);
  });

  it('blanks strings, regexes and template text, and keeps the code around them', () => {
    expect(kept(`f(")", '(', /[)'"]/g, 12, true);`)).toBe('f(,,,12,true);');
    expect(kept('f(`) ${g(`(`, x)} )`)')).toMatch(/^f\((\$\{)?g\(,x\)\}?\)$/);
  });
});

describe('stripCComments', () => {
  it('removes line and block comments', () => {
    expect(stripCComments('int a; // see https://x.example\n/* it\'s */int b;')).toBe('int a; \nint b;');
  });

  it.each([
    ['a URL in a string', 'OpenURL("https://x.example/a");'],
    ['/* in a string', 'f("a/*"); g("*/");'],
    ['escaped quotes', String.raw`f("a \" // b"); g('"'); h("// c"); k('\'');`],
  ])('leaves %s intact', (_name, src) => {
    expect(stripCComments(src)).toBe(src);
  });
});
