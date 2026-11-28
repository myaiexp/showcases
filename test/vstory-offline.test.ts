// VStory examples stay offline: no fetch, no remote URLs, images only from shared/images.ts
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { avatar, icon, landscape, tile } from '../packages/vstory/shared/images.ts';

const pkgDir = join(import.meta.dirname, '../packages/vstory');

/** Example .ts files plus the shared helpers they run on. */
function sources(): [string, string][] {
  const out = exampleSources('vstory');
  for (const f of readdirSync(join(pkgDir, 'shared'))) {
    if (f.endsWith('.ts')) out.push([`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
  }
  return out;
}

/**
 * Image characters take a URL and Lottie characters can take a path; the docs' snippets use
 * base64 data URLs. Here pictures come from shared/images.ts (SVG data URLs) and Lottie data
 * is written inline, so cards and full views never touch the network. Comments are skipped
 * (they may cite the docs' URLs), and so is the SVG namespace, which is a name, not a request.
 */
describe('vstory makes no network requests', () => {
  const files = sources();

  it('finds the examples', () => {
    expect(files.filter(([name]) => !name.startsWith('shared/')).length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = src
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
      .replaceAll('http://www.w3.org/2000/svg', '');
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`(]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\burl\(\s*['"]?(?!data:|#)/);
    // An image or path given as a string literal must be inline data.
    expect(code).not.toMatch(/\b(image|src|path|url)\s*:\s*['"`](?!data:|M|m|<)/);
  });

  it('shared/images.ts returns data URLs only', () => {
    for (const url of [icon('star'), avatar('AB'), landscape(), tile('x', '#000')]) {
      expect(url.startsWith('data:image/svg+xml')).toBe(true);
    }
  });
});
