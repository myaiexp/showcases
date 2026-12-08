// Swiper examples stay offline, destroy what they start and leave the page's URL alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(new RegExp(`\\b${name}\\(`, 'g'))) {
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

const pkgDir = join(import.meta.dirname, '../packages/swiper');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('swiper');
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  try {
    return [[`${slug}/style.css`, readFileSync(join(pkgDir, 'examples', slug, 'style.css'), 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});
/** An example that runs Swiper inside its own iframe page (shared/frame.ts) may touch that page's URL. */
const usesFrame = (src: string): boolean => /from\s+['"]\.\.\/\.\.\/shared\/frame\.ts['"]/.test(src);

describe('swiper examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    // The SVG namespace is a URL that is never fetched.
    const urls = code.replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''");
    expect(urls).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    expect(code, 'img src comes from shared/art.ts (data: URLs)').not.toMatch(/\bsrc:\s*['"`](?!data:)/);
    expect(code, 'injectStylesUrls loads remote CSS: use injectStyles').not.toMatch(/\binjectStylesUrls\b/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('swiper examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in stage.root, which the stage removes').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    const created = (code.match(/\bnew\s+(\w+\.)?Swiper\s*\(/g) ?? []).length;
    const owned = (code.match(/\bown\(\s*new\s+(\w+\.)?Swiper\s*\(/g) ?? []).length;
    expect(owned, 'every new Swiper(...) is wrapped in stage.own(...), which destroys it').toBe(created);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

describe('swiper examples leave the gallery page alone', () => {
  it.each(examples)('%s', (_name, src) => {
    if (usesFrame(src)) return;
    const code = noStrings(strip(src));
    // The gallery routes on the URL hash: Hash Navigation and History rewrite it.
    expect(code, 'HashNavigation and History run in shared/frame.ts').not.toMatch(/\b(HashNavigation|History)\b/);
    expect(code, 'hashNavigation runs in shared/frame.ts').not.toMatch(/\bhashNavigation\s*:/);
    expect(code, 'history runs in shared/frame.ts').not.toMatch(/\bhistory\s*:/);
    expect(strip(src), "'swiper/bundle' installs HashNavigation and History").not.toMatch(/['"]swiper\/bundle['"]/);
    expect(code).not.toMatch(/\b(window\.)?(location\.hash\s*=|history\.(push|replace)State)/);
  });
});
