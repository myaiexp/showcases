// Paper.js examples stay offline and own their scope: no URLs, no fetch, pictures made in code
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { stripComments } from './source-text.ts';

/**
 * Paper loads whatever it is handed as a URL: `new Raster('…')`, `raster.source = '…'`,
 * `{ source: '…' }`, and `importSVG('…')` with a string that isn't markup (it fetches it).
 * The tutorials load mona.jpg and friends from paperjs.org; here pictures come from
 * shared/images.ts as canvases and data: URLs, and SVG is written as markup strings. XML
 * namespace URIs are allowed. Metadata files are skipped: they hold no running code.
 */
describe('paper-js examples make no network requests', () => {
  const files = exampleSources('paper-js');

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    const plain = code.replace(/['"`]http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xhtml|1999\/xlink)['"`]/g, "''");
    expect(plain).not.toMatch(/https?:\/\//i);
    expect(plain).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // A literal path handed to a loader is a request to the gallery's own host.
    expect(plain).not.toMatch(/\bnew\s+(?:paper\.)?Raster\(\s*['"`](?!data:)/);
    expect(plain).not.toMatch(/\bsource\s*[:=]\s*['"`](?!data:)/);
    expect(plain).not.toMatch(/\bimportSVG\(\s*['"`](?!\s*<)/);
    expect(plain).not.toMatch(/\bPaperScript\.load\b/);
  });
});

/**
 * Every scope an example sets up must go through `stage.own()`, which fits the scene and removes
 * the scope's views (their DOM listeners and frame loop) and projects when the card unmounts.
 */
describe('paper-js examples hand every scope to stage.own()', () => {
  const mains = exampleSources('paper-js').filter(([name]) => name.endsWith('/main.ts'));

  it.each(mains)('%s', (_name, src) => {
    const setups = src.match(/\.setup\(/g)?.length ?? 0;
    const owns = src.match(/\bstage\.own\(/g)?.length ?? 0;
    expect(owns).toBeGreaterThanOrEqual(setups);
    // paper.setup() would set up the page-wide default scope, which no card owns.
    expect(src).not.toMatch(/\bpaper\.setup\(/);
    expect(src).not.toMatch(/\bpaper\.install\(/);
  });
});
