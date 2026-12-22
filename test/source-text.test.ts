// Tests for the source-scanning helpers: comment stripping, literal blanking and call arguments
import { describe, expect, it } from 'vitest';
import { blankLiterals, callArgs, emptyStrings, stripCComments, stripComments, stripCssComments } from './source-text.ts';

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

describe('emptyStrings', () => {
  it.each([
    ['both kinds of quoted string', `f('fetch(a)', "fetch(b)");`, `f('', '');`],
    ['escaped quotes', String.raw`f('it\'s fetch(a)', "a \" fetch(b)"); g();`, `f('', ''); g();`],
    ['a template with no expressions', 'f(`fetch(a)`);', `f('');`],
    ['template text, keeping the expressions', 'f(`a ${g(`in ${x}`)} fetch(b)`);', 'f(`${g(`${x}`)}`);'],
    ['a tagged template, which stays a template', 'f(css`a { b: c }`);', 'f(css``);'],
    ['a template literal type', 'type A = `a-${string}-b`; f();', 'type A = `${string}`; f();'],
    ['import sources', `import { a } from './fetch(x)';`, `import { a } from '';`],
  ])('empties %s', (_name, src, out) => expect(emptyStrings(src)).toBe(out));

  it('leaves regexes, numbers and code alone, a quote in a regex included', () => {
    const src = `s.replace(/'/g, x); fetch(1); s.replace(/["\`]/, y);`;
    expect(emptyStrings(src)).toBe(src);
  });

  it('returns source it can read again', () => {
    const once = emptyStrings('f(`a ${b} c`, tag`d`, "e", `g`);');
    expect(emptyStrings(once)).toBe(once);
  });
});

describe('callArgs', () => {
  const args = (code: string, name: string): string[] => callArgs(code, name).map((call) => call.args);

  it('reads the arguments of every call, across nested calls, with where each call starts', () => {
    const code = 'load(a, f(1), { b: g() }); x.load();';
    expect(callArgs(code, 'load')).toEqual([
      { args: 'a, f(1), { b: g() }', count: 3, index: 0 },
      { args: '', count: 0, index: code.lastIndexOf('load') },
    ]);
  });

  it('is not cut short or run on by a bracket in a string, template or regex', () => {
    expect(args(`on(')', /[)]/, \`(\`, { signal }); after();`, 'on')).toEqual([`')', /[)]/, \`(\`, { signal }`]);
  });

  it('counts a call with a trailing comma, a nested comma or a comma in a string by its arguments', () => {
    expect(callArgs(`f(a,); f([a, b]); f('a, b', c); new F;`, 'f').map((call) => call.count)).toEqual([1, 1, 2]);
    expect(callArgs('new F;', 'new F')).toEqual([{ args: '', count: 0, index: 0 }]);
  });

  it('takes whole names only, and no call that is only text', () => {
    expect(args(`reload(1); loadAll(2); say('load(3)'); load(4);`, 'load')).toEqual(['4']);
  });

  it('takes a dotted name, a leading dot and `new` literally', () => {
    expect(args('Blockly.inject(1); Blocklyxinject(2);', 'Blockly.inject')).toEqual(['1']);
    expect(args('a.load(1); load(2);', '.load')).toEqual(['1']);
    expect(args('new  Phaser.Game(1); Phaser.Game(2);', 'new Phaser.Game')).toEqual(['1']);
  });

  it('finds a call written with type arguments or a space before the parenthesis', () => {
    expect(args('define<Map<string, number>>(1); define (2);', 'define')).toEqual(['1', '2']);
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

describe('stripCssComments', () => {
  it('removes comments, leaving // and /* in strings and urls', () => {
    expect(stripCssComments('a { /* url(https://x.example) */ color: red; }')).toBe('a {  color: red; }');
    const css = `a { background: url(//x.example/a.png); } b::after { content: "/*"; } c { d: '*/ \\' /*'; }`;
    expect(stripCssComments(css)).toBe(css);
  });
});
