// Tegaki examples stay offline, free their engines and leave page-wide registries alone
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
  const re = new RegExp(`\\b${name}\\(`, 'g');
  for (const m of code.matchAll(re)) {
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

const pkgDir = join(import.meta.dirname, '../packages/tegaki');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('tegaki');
const styles: [string, string][] = readdirSync(join(pkgDir, 'examples')).flatMap((slug) => {
  const file = join(pkgDir, 'examples', slug, 'style.css');
  try {
    return [[`${slug}/style.css`, readFileSync(file, 'utf8')] as [string, string]];
  } catch {
    return [];
  }
});

/** The plugin names tegaki/core registers its own factories under. */
const BUILT_IN = new Set(['glow', 'taper', 'strokeGradient', 'globalGradient', 'variation', 'boil', 'annotate']);

/**
 * Fonts come from the tegaki/fonts/* bundles, served by the app itself, and the harfbuzz
 * WASM from harfbuzzjs; nothing else is fetched. The docs' CDN snippets (esm.sh, jsDelivr)
 * and createBundle's remote fontUrl stay out.
 */
describe('Tegaki examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    const urls = code.replace(/['"`]http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)['"`]/g, "''");
    expect(urls).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    expect(code, 'no @font-face rules of our own: fonts come from the bundles').not.toMatch(/@font-face/);
  });

  it.each(styles)('%s', (_name, css) => {
    expect(css).not.toMatch(/url\(\s*['"]?(?!data:)/);
    expect(css).not.toMatch(/@font-face|@import/);
  });
});

describe('Tegaki examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    // An engine left alive keeps its rAF loop, ResizeObserver and IntersectionObserver.
    const engines = code.match(/\bnew\s+TegakiEngine\s*\(/g)?.length ?? 0;
    const owned = code.match(/\.own\(\s*new\s+TegakiEngine\s*\(/g)?.length ?? 0;
    expect(owned, 'wrap every new TegakiEngine in stage.own(...)').toBe(engines);
    expect(code, 'elements go in a stage pane, which the stage removes').not.toMatch(/document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/);
    if (/\bcreateObjectURL\b/.test(code)) expect(code, 'revoke object URLs on dispose').toMatch(/\brevokeObjectURL\b/);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

describe('Tegaki examples leave page-wide registries alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    // shared/setup.ts registers harfbuzz once; a second registration or null clears every engine's shaper.
    expect(code, 'registerShaper is page-wide: shared/setup.ts owns it').not.toMatch(/\bregisterShaper\s*\(/);
    // registerTegakiElement checks the registry first; define() throws on a second card.
    expect(code, 'define elements with registerTegakiElement').not.toMatch(/customElements\.define\s*\(/);
  });

  it('every createPlugin name is unique and none is a built-in name', () => {
    const seen = new Map<string, string>();
    for (const [name, src] of examples) {
      for (const args of callArgs(strip(src), 'createPlugin')) {
        const m = /\bname:\s*['"`]([^'"`]+)['"`]/.exec(args);
        expect(m, `${name}: createPlugin needs a literal name`).not.toBeNull();
        const plugin = m![1]!;
        // registerPlugin replaces a factory registered under the same name, page-wide.
        expect(BUILT_IN.has(plugin), `${name}: '${plugin}' would replace the built-in factory`).toBe(false);
        expect(seen.get(plugin), `${name}: '${plugin}' is already a plugin name in ${seen.get(plugin)}`).toBeUndefined();
        seen.set(plugin, name);
      }
    }
  });
});
