// Tests for new-example's argument rules and the text of the starter files it writes
import { parseAst } from 'vite';
import { describe, expect, it } from 'vitest';
import { isScopedCss } from '../../test/tree.ts';
import { exampleFiles, type NewExample, parseArgs } from './files.ts';

describe('parseArgs', () => {
  it('reads a reference example with its section', () => {
    expect(parseArgs(['d3', 'bar-chart', 'Bar chart', 'Shapes'])).toEqual({
      pkg: 'd3',
      slug: 'bar-chart',
      title: 'Bar chart',
      section: 'Shapes',
    });
  });

  it('reads a showcase, which has no section', () => {
    expect(parseArgs(['--showcase', 'd3', 'small-world', 'Small world'])).toEqual({
      pkg: 'd3',
      slug: 'small-world',
      title: 'Small world',
      section: undefined,
    });
  });

  it.each([
    ['nothing', []],
    ['no title', ['d3', 'bars']],
    ['an empty title', ['d3', 'bars', '', 'Shapes']],
    ['a reference example without a section', ['d3', 'bars', 'Bars']],
    ['a showcase with a section', ['--showcase', 'd3', 'bars', 'Bars', 'Shapes']],
    ['a reference title left unquoted', ['d3', 'bars', 'My', 'Bars', 'Shapes']],
    ['a showcase title left unquoted', ['--showcase', 'd3', 'bars', 'My', 'Bars']],
  ])('answers %s with the usage line', (_name, argv) => {
    expect(() => parseArgs(argv)).toThrow(/^usage: pnpm new-example /);
  });

  it.each(['Bars', '-bars', 'bar_chart', 'bar chart', '../bars', "bars']"])('refuses the slug %j for package or example', (slug) => {
    expect(() => parseArgs([slug, 'bars', 'Bars', 'Shapes'])).toThrow('kebab-case');
    expect(() => parseArgs(['d3', slug, 'Bars', 'Shapes'])).toThrow('kebab-case');
  });

  // Each of these ends the comment that heads a generated file, so the rest would run as code.
  it.each(['a */ b', 'a\nb', 'a\rb', 'a\u2028b', 'a\u2029b'])('refuses the title %j', (title) => {
    expect(() => parseArgs(['d3', 'bars', title, 'Shapes'])).toThrow('title must be one line without */');
  });
});

describe('exampleFiles', () => {
  const HARD = 'It\'s "quoted", `ticked` ${x} \\ // and /* open';
  const reference: NewExample = { pkg: 'chart-js', slug: 'bar-chart', title: HARD, section: 'Bars & "lines"' };
  const showcase: NewExample = { ...reference, section: undefined };
  const render = (example: NewExample): Map<string, string> => new Map(exampleFiles(example, '2026-01-02'));
  /** Top-level statement types, so a title that broke out of its string shows up as an extra one. */
  const statements = (src: string): string[] => parseAst(src, { lang: 'ts' }).body.map((s) => s.type);

  it('writes meta.ts for a reference example and showcase.ts for a showcase, first in the list', () => {
    expect([...render(reference).keys()]).toEqual(['meta.ts', 'main.ts', 'style.css']);
    expect([...render(showcase).keys()]).toEqual(['showcase.ts', 'main.ts', 'style.css']);
  });

  it.each([
    ['meta.ts', reference, ['ImportDeclaration', 'ExportDefaultDeclaration']],
    ['showcase.ts', showcase, ['ImportDeclaration', 'ExportDefaultDeclaration']],
    ['main.ts', reference, ['ImportDeclaration', 'ImportDeclaration', 'VariableDeclaration', 'ExportDefaultDeclaration']],
  ])('keeps quotes and comment marks in the title inside its strings in %s', (name, example, expected) => {
    const src = render(example).get(name)!;
    expect(statements(src)).toEqual(expected);
    expect(src.split('\n')[0]).toMatch(/^\/\/ \S/);
  });

  it('nests style.css under the example\'s own selector, below a header comment', () => {
    const css = render(reference).get('style.css')!;
    expect(css.startsWith('/*')).toBe(true);
    expect(isScopedCss(css, 'chart-js/bar-chart')).toBe(true);
  });
});
