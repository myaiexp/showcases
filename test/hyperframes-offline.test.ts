// HyperFrames examples load nothing remote: CDN scripts are bundled, other URLs are refused
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { CDN_URL, localize } from '../packages/hyperframes/shared/libs.ts';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

const root = join(import.meta.dirname, '../packages/hyperframes/examples');

/** Every composition file (`*.html`) of every example, as [example/file, source]. */
function compositions(): [string, string][] {
  const out: [string, string][] = [];
  for (const slug of readdirSync(root)) {
    for (const f of readdirSync(join(root, slug))) {
      if (f.endsWith('.html')) out.push([`${slug}/${f}`, readFileSync(join(root, slug, f), 'utf8')]);
    }
  }
  return out;
}

function installed(pkg: string): string {
  const json = readFileSync(join(import.meta.dirname, '../node_modules', pkg, 'package.json'), 'utf8');
  return (JSON.parse(json) as { version: string }).version;
}

const ORIGIN = 'https://gallery.test';
// localize() writes the bundled copies as absolute URLs on the page's own origin.
beforeAll(() => vi.stubGlobal('location', new URL(`${ORIGIN}/showcases/`)));
afterAll(() => vi.unstubAllGlobals());

describe('localize', () => {
  const script = (url: string): string => `<script src="${url}"></script>`;
  const CDN = 'https://cdn.jsdelivr.net/npm';

  it('points a bundled URL at a file this page serves', async () => {
    const out = await localize(script(`${CDN}/gsap@3.15.1/dist/gsap.min.js`));
    expect(out).toMatch(/^<script src="https:\/\/gallery\.test\/[^"]*gsap\.min[^"]*\.js[^"]*"><\/script>$/);
  });

  it('throws on a package file that is not bundled, naming the row to add', async () => {
    await expect(localize(script(`${CDN}/gsap@3.15.1/dist/Flip.min.js`))).rejects.toThrow('add "gsap/dist/Flip.min.js"');
  });

  it.each([
    ['a jsDelivr URL with no version', `${CDN}/gsap/dist/gsap.min.js`],
    ['a jsDelivr URL with no file', `${CDN}/gsap@3.15.1`],
    ['another host', 'https://example.com/gsap.min.js'],
  ])('throws on %s', async (_what, url) => {
    await expect(localize(script(url))).rejects.toThrow(`load nothing remote, found ${url}`);
  });

  it('leaves XML namespaces alone', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
    expect(await localize(svg)).toBe(svg);
  });
});

describe('hyperframes compositions load only bundled scripts', () => {
  const files = compositions();

  it('finds the compositions', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', async (_name, html) => {
    // The stage's own check, so whatever would throw in the browser fails here.
    await localize(html);
    for (const [url, pkg, version] of html.matchAll(CDN_URL)) {
      expect(version, `${url} names the installed version`).toBe(installed(pkg!));
    }
    // A fetch inside a composition would reach the network at play time; files come through `files`.
    expect(html).not.toMatch(/\bfetch\s*\(\s*['"`]https?:/);
  });
});

describe('hyperframes example code stays offline and plays through the stage', () => {
  const files = exampleSources('hyperframes');

  it.each(files)('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/https?:\/\/(?!www\.w3\.org\/)/i);
    // The stage gives the player its card settings (muted, no controls) and removes it on cleanup.
    expect(code).not.toMatch(/createElement\(\s*['"]hyperframes-player['"]/);
  });
});
