// opentype.js examples stay offline, free what they start and leave page-wide font state alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");
const SVG_NS = /['"`]http:\/\/www\.w3\.org\/2000\/svg['"`]/g;

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(new RegExp(`\\b${name.replace(/\./g, '\\.')}\\(`, 'g'))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') depth--;
    }
    out.push(code.slice(start, i - 1));
  }
  return out;
}

const pkgDir = join(import.meta.dirname, '../packages/opentype-js');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('opentype-js');

describe('opentype-js examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (name, src) => {
    const code = strip(src).replace(SVG_NS, "''");
    // shared/fonts.ts is the one place that fetches: the site's own font files, once per page.
    if (name !== 'shared/fonts.ts') expect(code, 'fonts come from fontFile()').not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // 2.0 keeps load/loadSync only to log a deprecation error; download() does the same.
    expect(code, 'parse bytes from fontFile() instead of load()').not.toMatch(/\bopentype\.load(Sync)?\s*\(/);
    expect(code, 'parse bytes from fontFile() instead of load()').not.toMatch(
      /\bimport\s*\{[^}]*\bload(Sync)?\b[^}]*\}\s*from\s*['"]opentype\.js['"]/,
    );
    expect(code, 'Font.download() only logs in 2.0: save through toArrayBuffer').not.toMatch(/\.download\s*\(/);
    // An image or font in example code would be a request to the gallery's own host.
    // url(#id) points inside the page's own SVG (filters, gradients) and is allowed.
    expect(code, 'no url() in FontFace sources or styles').not.toMatch(/\burl\(\s*['"`]?(?!data:|blob:|#|\$\{)/);
  });
});

describe('opentype-js examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    expect(code, 'set text with textContent; SVG goes in through toDOMElement or setAttribute').not.toMatch(
      /\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML/,
    );
    const created = (code.match(/\bURL\.createObjectURL\s*\(/g) ?? []).length;
    const revoked = (code.match(/\bURL\.revokeObjectURL\s*\(/g) ?? []).length;
    expect(revoked, 'every blob: url is revoked').toBeGreaterThanOrEqual(created);
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(/);
      expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });

  it.each(examples)('%s saves files only from a full-view button', (_name, src) => {
    const code = noStrings(strip(src));
    // An <a download> click starts a file download: never in a card.
    for (const m of code.matchAll(/\.download\s*=|\bdownload:/g)) {
      const before = code.slice(Math.max(0, m.index - 600), m.index);
      expect(before, 'the download link is made in a stage.button onClick').toMatch(/stage\.button\(/);
    }
  });
});

describe('opentype-js examples leave page-wide state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    // Font.prototype.defaultRenderOptions (and its features array) is one object every Font
    // reads: replace a font's own copy, never write into it.
    expect(code, 'replace font.defaultRenderOptions, never assign into it').not.toMatch(
      /defaultRenderOptions(\.\w+|\[[^\]]+\])+\s*(=(?!=)|\.push\(|\.splice\()/,
    );
    expect(code, 'the prototype is page-wide').not.toMatch(/\b(Font|Glyph|Path|BoundingBox)\.prototype\b/);
    // A web font added to document.fonts is page-wide: it is named for its example, and removed.
    const faces = callArgs(code, 'new FontFace');
    if (faces.length) {
      expect(code, 'document.fonts.delete on dispose').toMatch(/document\.fonts\.delete\(/);
    }
    for (const args of faces) {
      expect(args, 'web font families are named otjs-<something>').toMatch(/^\s*(['"`]otjs-|[\w.]+)/);
    }
  });

  it.each(examples.filter(([n]) => n.endsWith('/main.ts')))('%s names its FontFace families otjs-*', (_n, src) => {
    const code = strip(src);
    for (const args of callArgs(code, 'new FontFace')) {
      const first = args.split(',')[0]!.trim();
      if (/^['"`]/.test(first)) expect(first, 'web font families start otjs-').toMatch(/^['"`]otjs-/);
    }
  });
});
