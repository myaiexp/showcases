// Paper Shaders examples stay offline: no fetch, no URLs, images only from shared/images.ts
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { stripComments, stripCssComments } from './source-text.ts';
import { loadImage } from '../packages/paper-shaders/shared/images.ts';

const pkgDir = join(import.meta.dirname, '../packages/paper-shaders');

/** Example .ts and .css files plus the shared helpers they run on. */
function sources(): [string, string][] {
  const out = exampleSources('paper-shaders');
  for (const slug of readdirSync(join(pkgDir, 'examples'))) {
    const css = join(pkgDir, 'examples', slug, 'style.css');
    try {
      out.push([`${slug}/style.css`, readFileSync(css, 'utf8')]);
    } catch {
      // most examples have no style.css
    }
  }
  for (const f of readdirSync(join(pkgDir, 'shared'))) {
    if (/\.(ts|css)$/.test(f)) out.push([`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
  }
  return out;
}

/**
 * The image shaders take an <img>. The docs load theirs from URLs; here every picture and logo
 * is painted by shared/images.ts and handed over as a data: or blob: URL, so cards and full
 * views never touch the network. Comments are skipped (they may cite the docs' URLs).
 */
describe('paper-shaders makes no network requests', () => {
  const files = sources();

  it('finds the examples', () => {
    expect(files.filter(([name]) => !name.startsWith('shared/')).length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (name, src) => {
    const code = name.endsWith('.css') ? stripCssComments(src) : stripComments(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`(]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\burl\(\s*['"]?(?!data:)/);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:)/);
    // Images go through shared/images.ts, whose loadImage() refuses remote URLs.
    if (!name.startsWith('shared/')) expect(code).not.toMatch(/\bnew\s+Image\s*\(|createElement\(\s*['"]img['"]/);
  });

  it('loadImage refuses anything but data: and blob: URLs', async () => {
    await expect(loadImage('https://example.com/a.png')).rejects.toThrow(/no remote images/);
    await expect(loadImage('/images/a.png')).rejects.toThrow(/no remote images/);
    await expect(loadImage('//cdn.example/a.png')).rejects.toThrow(/no remote images/);
  });
});
