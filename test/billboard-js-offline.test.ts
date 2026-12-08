// billboard.js examples stay offline, free their charts and register what they use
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

/** The text of every `{...}` block that follows `key:`, matched to its closing brace. */
function blocksAfter(code: string, key: string): string[] {
  const out: string[] = [];
  for (const m of code.matchAll(new RegExp(`\\b${key}:\\s*\\{`, 'g'))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '{') depth++;
      else if (code[i] === '}') depth--;
    }
    out.push(code.slice(start, i - 1));
  }
  return out;
}

const pkgDir = join(import.meta.dirname, '../packages/billboard-js');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('billboard-js');
const mains = examples.filter(([name]) => name.endsWith('/main.ts'));
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  try {
    return [[`${slug}/style.css`, readFileSync(join(pkgDir, 'examples', slug, 'style.css'), 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});

// data.type value → the ESM resolver that registers it (MODULE_IMPORTS.md, Module catalogue).
const TYPES: Record<string, string> = {
  line: 'line',
  spline: 'spline',
  step: 'step',
  area: 'area',
  'area-spline': 'areaSpline',
  'area-step': 'areaStep',
  'area-line-range': 'areaLineRange',
  'area-spline-range': 'areaSplineRange',
  'area-step-range': 'areaStepRange',
  bar: 'bar',
  scatter: 'scatter',
  bubble: 'bubble',
  candlestick: 'candlestick',
  pie: 'pie',
  donut: 'donut',
  gauge: 'gauge',
  polar: 'polar',
  radar: 'radar',
  funnel: 'funnel',
  treemap: 'treemap',
};
const TYPE_NAMES = Object.keys(TYPES).join('|');

/** Calls `name(` as a resolver: imported from billboard.js and called somewhere in the file. */
const calls = (code: string, name: string): boolean => new RegExp(`(?:^|[^\\w$.]|\\.\\.\\.)${name}\\(`, 'm').test(code);

describe('billboard.js examples make no network requests', () => {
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
    // data.url and background.imgUrl load whatever they are given: only blob: or data: URLs.
    for (const m of code.matchAll(/\b(url|imgUrl):\s*(['"`])([^'"`]*)\2/g)) {
      expect(m[3], `${m[1]} must be a blob: or data: URL`).toMatch(/^(data:|blob:)/);
    }
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:|#)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('billboard.js examples free what they start', () => {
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
    for (const args of callArgs(code, 'generate')) {
      // Without bindto, bb.generate appends a fresh div to document.body.
      expect(args, `${name}: bb.generate needs a bindto`).toMatch(/\bbindto:/);
    }
    if (name.endsWith('/main.ts')) {
      expect(code, 'every example is bbExample(import.meta.url, …)').toMatch(/bbExample\(\s*import\.meta\.url/);
    }
    const generated = (code.match(/\bbb\.generate\(/g) ?? []).length;
    const owned = (code.match(/\bstage\.own\(\s*bb\.generate\(/g) ?? []).length;
    expect(owned, `${name}: every bb.generate goes through stage.own(...)`).toBe(generated);
    if (/\bcreateObjectURL\(/.test(code)) expect(code, 'revoke object URLs on dispose').toMatch(/revokeObjectURL\(/);
  });
});

describe('billboard.js examples leave page-wide state alone', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    if (/\bbb\.defaults\(/.test(code)) {
      expect(code, `${name}: bb.defaults() changes every later chart in the window: { frame: true }`).toMatch(/\bframe:\s*true\b/);
    }
    expect(src, 'theme stylesheets are global: pass { theme } to bbExample').not.toMatch(
      /import\s+['"]billboard\.js\/dist\/.*\.css/,
    );
    if (/from\s+['"]billboard\.js\/canvas['"]/.test(src)) {
      // The canvas resolvers install no-op shape modules on the shared prototype (traps.md).
      expect(code, `${name}: canvas examples run with { frame: true }`).toMatch(/\bframe:\s*true\b/);
    }
    if (/\btheme:\s*'(?!dark')/.test(strip(src))) {
      // The first chart in a window caches its theme's colour pattern on document.body.
      expect(code, `${name}: a non-dark theme runs with { frame: true }`).toMatch(/\bframe:\s*true\b/);
    }
  });
});

describe('billboard.js examples register every module they use', () => {
  // A resolver registers its module once per window, so a missing one still works in the gallery
  // after another card registered it, and fails when this example is the first one opened.
  it.each(mains)('%s', (name, src) => {
    const raw = strip(src);
    const code = noStrings(raw);
    const typeValues = [
      ...[...raw.matchAll(new RegExp(`\\btype:\\s*['"](${TYPE_NAMES})['"]`, 'g'))].map((m) => m[1]!),
      ...blocksAfter(raw, 'types').flatMap((b) =>
        [...b.matchAll(new RegExp(`:\\s*['"](${TYPE_NAMES})['"]`, 'g'))].map((m) => m[1]!),
      ),
      ...callArgs(raw, 'transform').flatMap((a) => [...a.matchAll(new RegExp(`['"](${TYPE_NAMES})['"]`, 'g'))].map((m) => m[1]!)),
    ];
    for (const t of typeValues) {
      expect(calls(code, TYPES[t]!), `${name}: type '${t}' needs ${TYPES[t]}() called`).toBe(true);
    }
    const needs: [RegExp, string][] = [
      [/\bgrid:\s*\{|\.[xy]grids\b/, 'grid'],
      [/(?<!\w)regions:\s*\[|\.regions\b/, 'regions'],
      [/\.flow\(/, 'flow'],
      [/\.export\(/, 'exportApi'],
      [/\.categor(y|ies)\(/, 'category'],
      [/\bzoom:\s*\{|\.zoom\b/, 'zoom'],
      [/\bsubchart:\s*\{|\.subchart\b/, 'subchart'],
      [/\bselection:\s*\{|(?<!stage)\.(select|unselect|selected)\(/, 'selection'],
    ];
    for (const [use, resolver] of needs) {
      if (use.test(code)) expect(calls(code, resolver), `${name}: needs ${resolver}() called`).toBe(true);
    }
  });
});
