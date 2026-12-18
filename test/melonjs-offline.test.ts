// melonJS examples run in their iframe, stay offline, keep quiet in cards and use engine timers
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metaFileOf } from './meta-file.ts';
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

const pkgDir = join(import.meta.dirname, '../packages/melonjs');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('melonjs');
const slugs = readdirSync(join(pkgDir, 'examples')).filter((s) => !s.startsWith('.'));
const meta = (slug: string): string => readFileSync(metaFileOf(join(pkgDir, 'examples', slug)).path, 'utf8');
/** Every .ts file of one example, joined, comments removed. */
const exampleCode = (slug: string): string =>
  examples
    .filter(([name]) => name.startsWith(`${slug}/`))
    .map(([, src]) => strip(src))
    .join('\n');

/** Art, maps, shaders and sound are made in code: assets are inline data or data:/blob: URLs. */
describe('melonJS examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code, 'image/audio sources are data: or blob: URLs').not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    // A loader descriptor's src, when it is a literal, is a data: URL; a variable holding one is fine.
    expect(code, 'loader src literals are data: URLs').not.toMatch(/\bsrc:\s*['"`](?!data:)/);
    expect(code, 'nothing the app does not ship').not.toMatch(/\bloadFontFace\b|@font-face/);
  });
});

describe('melonJS examples run in their own iframe', () => {
  it.each(slugs)('%s', (slug) => {
    const main = strip(readFileSync(join(pkgDir, 'examples', slug, 'main.ts'), 'utf8'));
    expect(main, 'export default melonExample(import.meta.url, …)').toMatch(/export default melonExample\(\s*import\.meta\.url\s*,/);
    const code = noStrings(exampleCode(slug));
    for (const args of callArgs(code, 'new Application')) {
      // The pinned WebGL 2 backend (software GPUs allowed), #screen and fit scaling.
      expect(args, 'new Application(w, h, { ...stage.settings, … })').toMatch(/\.\.\.stage\.settings\b/);
    }
    expect(code, 'the stage owns focus handling: the gallery is the host').not.toMatch(/\bsetFocusEvents\s*\(/);
    expect(code, 'the iframe never reaches into the gallery page').not.toMatch(/\b(window\.)?(parent|top)\.(document|window|location)\b/);
  });
});

describe('melonJS examples use the engine clock', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    // Engine timers are pause-aware and die with the app (melonjs-scenes-and-state § Timers).
    expect(code, 'timer.setTimeout/setInterval, not window timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'timer.setTimeout/setInterval, not window timers').not.toMatch(/\b(window|globalThis)\.set(Interval|Timeout)\s*\(/);
    expect(code, 'update(dt) or event.GAME_UPDATE, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
  });
});

describe('melonJS cards stay silent', () => {
  it.each(slugs)('%s', (slug) => {
    const code = noStrings(exampleCode(slug));
    const sound = /\baudio\.(play|playTrack|tone|noise|fade|resumeTrack)\s*\(/.test(code);
    if (sound) {
      // The host never mounts an audio card, so a sound example needs no preview branch.
      expect(meta(slug), 'an example that plays sound sets audio: true in meta.ts').toMatch(/\baudio:\s*true\b/);
    }
  });
});
