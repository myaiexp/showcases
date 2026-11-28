// AntV G2 examples stay offline: no fetch, no remote URLs, data from shared/data.ts only
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/**
 * The G2 docs load nearly every dataset with `data: { type: 'fetch', value: 'https://…' }` and
 * images (image mark, `src`) from alipayobjects.com. Here the datasets come from the vendored
 * repo files through packages/g2/shared/data.ts, so any URL, fetch or remote image in an example
 * or a shared helper is a leak. XML namespace URIs inside SVG markup are allowed, and so is a
 * fetch connector pointed at a blob: or data: URL made in the page.
 */
function sharedSources(): [string, string][] {
  const dir = join(import.meta.dirname, '../packages/g2/shared');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => [`shared/${f}`, readFileSync(join(dir, f), 'utf8')]);
}

function strip(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xhtml|1999\/xlink)/g, '');
}

describe('g2 examples make no network requests', () => {
  const files = [...exampleSources('g2'), ...sharedSources()];

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(1);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+WebSocket\b|\bEventSource\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // A fetch connector may only read a URL made in the page (blob: or data:).
    for (const m of code.matchAll(/type\s*:\s*['"]fetch['"][\s\S]{0,200}?value\s*:\s*([^,}\n]+)/g)) {
      expect(m[1], 'fetch connector value').toMatch(/blob|data:|createObjectURL|Url\b|url\b/);
    }
    // Image marks and style.src take data: URLs or canvases painted in code.
    expect(code).not.toMatch(/\bsrc\s*[:=]\s*['"`](?!data:)/);
  });
});
