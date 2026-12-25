// Tests for the package.ts text and repo link that new-package writes from registry metadata
import { parseAst } from 'vite';
import { describe, expect, it } from 'vitest';
import { packageFile, repoUrl } from './package-file.ts';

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

describe('repoUrl', () => {
  // The forms npm's registry returns for packages in this repo.
  it.each([
    'https://github.com/owner/lib',
    'https://github.com/owner/lib.git',
    'http://github.com/owner/lib.git',
    'git+https://github.com/owner/lib.git',
    'git://github.com/owner/lib.git',
    'git@github.com:owner/lib.git',
    'git+ssh://git@github.com/owner/lib.git',
    'git+https://someone@github.com/owner/lib.git',
  ])('turns %s into the page a browser opens', (url) => {
    expect(repoUrl({ url })).toBe('https://github.com/owner/lib');
    expect(repoUrl(url)).toBe('https://github.com/owner/lib');
  });
  it('keeps another host, and a name with a dot in it', () => {
    expect(repoUrl('git+https://gitlab.com/owner/lib.js.git')).toBe('https://gitlab.com/owner/lib.js');
    expect(repoUrl('git@gitlab.com:owner/lib.js.git')).toBe('https://gitlab.com/owner/lib.js');
  });
  it('is empty when the registry names no repository', () => {
    expect(repoUrl(undefined)).toBe('');
    expect(repoUrl({})).toBe('');
  });
});
