// Tests for the package.ts text that new-package writes from registry metadata
import { parseAst } from 'vite';
import { describe, expect, it } from 'vitest';
import { packageFile } from './package-file.ts';

const render = (description: string): string =>
  packageFile({ npm: 'my-lib', description, category: 'Data/Viz', homepage: 'https://x.dev', repo: '', today: '2026-01-02' });

/** Top-level statement types, so injected code shows up as an extra one. */
const statements = (src: string): string[] => parseAst(src, { lang: 'ts' }).body.map((s) => s.type);

describe('packageFile', () => {
  it('opens with a comment naming the package and its description', () => {
    expect(render('Draws charts').split('\n')[0]).toBe('// my-lib: Draws charts');
  });
  it.each([
    ['\\n', '\n'],
    ['\\r', '\r'],
    ['U+2028', '\u2028'],
    ['U+2029', '\u2029'],
  ])('keeps a description with a %s line break inside the comment', (_name, eol) => {
    const src = render(`Charts${eol}globalThis.injected = 1;`);
    expect(statements(src)).toEqual(['ImportDeclaration', 'ExportDefaultDeclaration']);
    expect(src.split('\n')[0]).toBe('// my-lib: Charts globalThis.injected = 1;');
  });
});
