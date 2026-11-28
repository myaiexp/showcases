// D3 examples stay offline: no fetch, no remote URLs, d3-fetch only on URLs made in the page
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/**
 * The docs' examples load data from Observable and CDN URLs. Here data comes from
 * packages/d3/shared/data.ts (the docs' own files, bundled as text), world-atlas, or code, so
 * any URL or raw request in an example or a shared helper is a leak. The d3-fetch examples
 * read blob: or data: URLs made in the page, never a string literal. XML namespace URIs
 * (SVG, XHTML, XLink) are allowed: they name a namespace, nothing is fetched.
 */
function sharedSources(): [string, string][] {
  const dir = join(import.meta.dirname, '../packages/d3/shared');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => [`shared/${f}`, readFileSync(join(dir, f), 'utf8')]);
}

function strip(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xhtml|1999\/xlink|XML\/1998\/namespace|2000\/xmlns\/)/g, '');
}

describe('d3 examples make no network requests', () => {
  const files = [...exampleSources('d3'), ...sharedSources()];

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(1);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+WebSocket\b|\bEventSource\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // d3-fetch takes a URL made in the page (URL.createObjectURL, a data: URL), never a literal path.
    expect(code).not.toMatch(/d3\.(?:csv|tsv|json|text|xml|svg|html|image|blob|buffer)\(\s*['"`](?!data:)/);
    // d3.dsv takes the delimiter first and the URL second.
    expect(code).not.toMatch(/d3\.dsv\(\s*['"`][^'"`]*['"`]\s*,\s*['"`](?!data:)/);
    // Images and <image href> are data: URLs or blobs painted in code.
    expect(code).not.toMatch(/\b(?:src|href|xlink:href)['"]?\s*[,:=]\s*['"`](?!data:|#)/);
  });
});
