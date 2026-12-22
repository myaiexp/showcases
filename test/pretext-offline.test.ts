// Pretext showcases stay offline and give back the page-wide locale they change
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const root = join(import.meta.dirname, '../packages/pretext/examples');
const slugOf = (name: string): string => name.split('/')[0] ?? name;
const isShowcase = (name: string): boolean => existsSync(join(root, slugOf(name), 'showcase.ts'));
const strip = (src: string): string => src.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

describe('pretext showcases make no network requests', () => {
  const files = exampleSources('pretext').filter(([name]) => isShowcase(name));

  it('finds the showcases', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src).replace(/['"`]http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xhtml|1999\/xlink)['"`]/g, "''");
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/https?:\/\//i);
  });
});

/** setLocale() is page-wide: a showcase that sets a locale restores the page's on cleanup. */
describe('pretext showcases restore the locale', () => {
  const bySlug = new Map<string, string>();
  for (const [name, src] of exampleSources('pretext')) {
    if (!isShowcase(name)) continue;
    const slug = slugOf(name);
    bySlug.set(slug, (bySlug.get(slug) ?? '') + strip(src));
  }
  const entries = [...bySlug].filter(([, src]) => /\bsetLocale\(\s*[^)\s]/.test(src));

  it('finds a showcase that sets one', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it.each(entries)('%s', (_slug, src) => {
    expect(src).toMatch(/\bsetLocale\(\s*\)/);
  });
});
