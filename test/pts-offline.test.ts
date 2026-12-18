// Pts examples stay offline, free their spaces, keep cards silent and leave the page alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metaFileOf } from './meta-file.ts';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'Sound.load(url)' is not taken for a call. */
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

const sharedDir = join(import.meta.dirname, '../packages/pts/shared');
const shared: [string, string][] = readdirSync(sharedDir)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(sharedDir, f), 'utf8')]);
const examples = exampleSources('pts');
const metas = new Map(
  readdirSync(join(import.meta.dirname, '../packages/pts/examples')).map((slug) => [
    slug,
    readFileSync(metaFileOf(join(import.meta.dirname, '../packages/pts/examples', slug)).path, 'utf8'),
  ]),
);

/**
 * Images and sounds are made in code (data: and blob: URLs, oscillators), so no example
 * fetches. Img.load and Sound.load take only URLs built in the page.
 */
describe('Pts examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker|SharedWorker)\b|\bsendBeacon\b/);
    expect(code.replace(/['"`]http:\/\/www\.w3\.org\/2000\/svg['"`]/g, "''")).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    for (const args of [...callArgs(code, 'load'), ...callArgs(code, 'loadAsync')]) {
      expect(args, 'Img.load / Sound.load take a data: or blob: URL made in code').not.toMatch(/^\s*['"`](?!data:|blob:)/);
    }
  });
});

describe('Pts examples clean up through the stage', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate in a player or stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait or a Tempo, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    // A space left alive keeps its rAF loop, ResizeObserver and pointer listeners after the card goes.
    const spaces = code.match(/\bnew\s+(CanvasSpace|SVGSpace|HTMLSpace)\s*\(/g)?.length ?? 0;
    const owned = code.match(/\.own\(\s*new\s+(CanvasSpace|SVGSpace|HTMLSpace)\s*\(/g)?.length ?? 0;
    expect(owned, 'wrap every new CanvasSpace / SVGSpace in stage.own(...)').toBe(spaces);
    if (/\bcreateObjectURL\b/.test(code)) expect(code, 'revoke object URLs on dispose').toMatch(/\brevokeObjectURL\b/);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

describe('Pts cards stay silent and leave the page alone', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    // quickStart and namespace write every Pts class, `space` and `form` onto globalThis.
    expect(code, 'no Pts.namespace / quickStart: they fill globalThis').not.toMatch(/\b(namespace|quickStart)\s*\(/);
    // UI.registerShape writes one page-wide registry that every card's UIs share.
    expect(code, 'UI.registerShape is page-wide').not.toMatch(/\bregisterShape\s*\(/);
    // Sound makes noise or asks for the microphone: only behind a click in the full view.
    if (/\bSound\.(generate|load|loadAsync|from|input)\s*\(/.test(code)) {
      const slug = name.split('/')[0]!;
      expect(metas.get(slug), 'an example that makes sound sets audio: true in meta.ts').toMatch(/\baudio:\s*true\b/);
    }
    expect(code, 'never record or download from a card').not.toMatch(/\.recorder\s*\(/);
  });
});
