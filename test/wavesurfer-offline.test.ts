// wavesurfer.js examples stay offline, free their instances and keep cards silent
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metaFileOf } from './meta-file.ts';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'ws.load(url)' is not taken for a call. */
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

const root = join(import.meta.dirname, '../packages/wavesurfer');
const shared: [string, string][] = readdirSync(join(root, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(root, 'shared', f), 'utf8')]);
const examples = exampleSources('wavesurfer');
const metas = new Map(
  readdirSync(join(root, 'examples')).map((slug) => [slug, readFileSync(metaFileOf(join(root, 'examples', slug)).path, 'utf8')]),
);

/**
 * Audio is synthesized in code (shared/samples.ts) and handed over as blob: URLs, so no
 * example fetches. `url` options and `load()` take a URL built in the page, never a literal.
 */
describe('wavesurfer.js examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|SharedWorker)\b|\bsendBeacon\b/);
    expect(code.replace(/['"`]http:\/\/www\.w3\.org\/2000\/svg['"`]/g, "''")).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code, 'url options come from stage.audio() or stage.url()').not.toMatch(/\burl\s*:\s*['"`](?!data:|blob:)/);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
    for (const args of callArgs(code, 'load')) {
      expect(args, 'ws.load takes a blob: URL made in code').not.toMatch(/^\s*['"`](?!data:|blob:)/);
    }
  });
});

describe('wavesurfer.js examples clean up through the stage', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const args of callArgs(code, 'addEventListener')) {
      expect(args, 'DOM listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    // An instance left alive keeps its media element, ResizeObserver and decoded audio.
    const created = code.match(/\bWaveSurfer\.create\s*\(/g)?.length ?? 0;
    const owned = code.match(/\.own\(\s*WaveSurfer\.create\s*\(/g)?.length ?? 0;
    expect(owned, 'wrap every WaveSurfer.create(...) in stage.own(...)').toBe(created);
    if (/\bcreateObjectURL\b/.test(code)) expect(code, 'revoke object URLs (or use stage.url)').toMatch(/\brevokeObjectURL\b/);
    if (/\bnew\s+(AudioContext|webkitAudioContext)\s*\(/.test(code)) {
      expect(code, 'close every AudioContext the example opens').toMatch(/\.close\s*\(/);
    }
    if (/\bgetUserMedia\s*\(|\bgetDisplayMedia\s*\(/.test(code)) {
      expect(code, 'stop the tracks of every stream the example opens').toMatch(/\.stop\s*\(/);
    }
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});

describe('wavesurfer.js cards stay silent and ask for nothing', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    const slug = name.split('/')[0]!;
    const audioOnly = /\baudio:\s*true\b/.test(metas.get(slug) ?? '');
    expect(code, 'autoplay would start sound on mount: play from a button instead').not.toMatch(/\bautoplay\s*:\s*true\b/);
    // The microphone prompt must never come from a card: full view only, behind a click.
    if (/\b(startMic|startRecording|getUserMedia|getDisplayMedia|getAvailableAudioDevices|enumerateDevices)\s*\(/.test(code)) {
      expect(audioOnly || /\bstage\.preview\b/.test(code), 'microphone calls need audio: true or a stage.preview guard').toBe(true);
    }
  });
});
