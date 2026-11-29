// HyperFrames examples load nothing remote: CDN scripts are bundled, other URLs are refused
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CDN_URL, LIB_KEYS } from '../packages/hyperframes/shared/libs.ts';
import { exampleSources } from './example-sources.ts';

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

const stripTs = (src: string): string => src.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const stripHtml = (src: string): string => src.replace(/<!--[\s\S]*?-->/g, '');
/** Any absolute http(s) URL other than a jsDelivr npm one or an XML namespace. */
const REMOTE = /https?:\/\/(?!www\.w3\.org\/)(?!cdn\.jsdelivr\.net\/npm\/)[^\s"'`)<>]+/;

describe('hyperframes compositions load only bundled scripts', () => {
  const files = compositions();

  it('finds the compositions', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const html = stripHtml(src);
    expect(html).not.toMatch(REMOTE);
    for (const [url, pkg, version, file] of html.matchAll(CDN_URL)) {
      expect(LIB_KEYS, `${url} is bundled in shared/libs.ts`).toContain(`${pkg}/${file}`);
      expect(version, `${url} names the installed version`).toBe(installed(pkg!));
    }
    // A fetch inside a composition would reach the network at play time; files come through `files`.
    expect(html).not.toMatch(/\bfetch\s*\(\s*['"`]https?:/);
  });
});

describe('hyperframes example code stays offline and plays through the stage', () => {
  const files = exampleSources('hyperframes');

  it.each(files)('%s', (_name, src) => {
    const code = stripTs(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/https?:\/\/(?!www\.w3\.org\/)/i);
    // The stage gives the player its card settings (muted, no controls) and removes it on cleanup.
    expect(code).not.toMatch(/createElement\(\s*['"]hyperframes-player['"]/);
  });
});
