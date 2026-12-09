// AG Charts examples stay offline, destroy what they start and leave page-wide state alone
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
  for (const m of code.matchAll(new RegExp(`\\b${name.replace('.', '\\.')}\\(`, 'g'))) {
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

const pkgDir = join(import.meta.dirname, '../packages/ag-charts');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('ag-charts');
const mains = examples.filter(([name]) => name.endsWith('/main.ts'));
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  try {
    return [[`${slug}/style.css`, readFileSync(join(pkgDir, 'examples', slug, 'style.css'), 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});

describe('ag-charts examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    // The SVG namespace is a URL that is never fetched; example.com links are never followed.
    const urls = code
      .replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''")
      .replace(/['"`]https:\/\/example\.com[^'"`]*['"`]/g, "''");
    expect(urls).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // Image fills and background images load from data: or blob: URLs painted in the example.
    expect(code, 'image urls are data: or blob: URLs made in code').not.toMatch(/\b(url|src):\s*['"`](?!data:|blob:)/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('ag-charts examples free what they start', () => {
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
    const created = (code.match(/\bAgCharts\.create\s*\(/g) ?? []).length;
    const owned = (code.match(/\bown\(\s*AgCharts\.create\s*\(/g) ?? []).length;
    expect(owned, 'every AgCharts.create(...) is wrapped in stage.own(...), which destroys it').toBe(created);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });

  it.each(mains)('%s spreads stage.options into every chart', (_name, src) => {
    const code = noStrings(strip(src));
    for (const args of callArgs(code, 'AgCharts.create')) {
      expect(args, 'AgCharts.create({ ...stage.options, … }): the stage container and dark theme').toMatch(
        /\.\.\.stage\.options\b/,
      );
    }
  });
});

describe('ag-charts examples leave page-wide state alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = strip(src);
    expect(code, 'shared/setup.ts registers modules once; pass `modules` to AgCharts.create instead').not.toMatch(
      /ModuleRegistry\.(registerModules|register|reset)\b/,
    );
    expect(code, 'the gallery shows the Community package only').not.toMatch(/['"]ag-charts-enterprise['"]/);
    expect(code, 'licence keys are page-wide').not.toMatch(/\bsetLicenseKey\b|\bsetGridContext\b/);
    expect(code, 'customElements.define is page-wide and permanent').not.toMatch(/customElements\.define/);
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*=/);
    if (/\.download\s*\(/.test(code)) {
      expect(code, 'download() saves a file: call it only from a full-view stage.button').toMatch(/stage\.button\(/);
    }
  });
});
