// tsParticles examples stay offline, stay in their card, free what they start, leave the page engine alone
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'fetch(url)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

/** The argument text of every `name(...)` call, matched to its closing parenthesis. */
function callArgs(code: string, name: string): { args: string; index: number }[] {
  const out: { args: string; index: number }[] = [];
  for (const m of code.matchAll(new RegExp(`${name}\\(`, 'g'))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '(') depth++;
      else if (code[i] === ')') depth--;
    }
    out.push({ args: code.slice(start, i - 1), index: m.index });
  }
  return out;
}

const pkgDir = join(import.meta.dirname, '../packages/tsparticles');
const shared: [string, string][] = readdirSync(join(pkgDir, 'shared'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(pkgDir, 'shared', f), 'utf8')]);
const examples = exampleSources('tsparticles');
const mains = examples.filter(([n]) => n.endsWith('/main.ts'));

describe('tsparticles examples make no network requests', () => {
  it('finds the examples', () => {
    expect(mains.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(
      /(?<![\w$.])fetch\s*\(|\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker)\b|\bsendBeacon\b/,
    );
    expect(code, 'no remote URLs').not.toMatch(/https?:\/\//i);
    expect(code, 'no protocol-relative URLs').not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // load({ url }) fetches the options; image/gif shapes, canvasMask.image and polygonMask.url
    // fetch their src. Pictures are drawn in code and passed as data: or blob: URLs.
    expect(code, 'options come inline, never from load({ url })').not.toMatch(/\burl\s*:\s*['"`](?!data:|blob:)/);
    expect(code, 'image sources are data: or blob: URLs').not.toMatch(/\bsrc\s*:\s*['"`](?!data:|blob:)/);
  });
});

describe('tsparticles examples stay inside their stage', () => {
  it.each(mains)('%s', (_name, src) => {
    const code = strip(src);
    for (const { args, index } of callArgs(code, '\\.load')) {
      if (!/\boptions\s*[:,}]/.test(args) && !/\belement\b/.test(args)) continue; // not a tsParticles load
      expect(args, 'load({ element: stage.root, ... }): without it the canvas goes on document.body').toMatch(
        /\belement\s*:/,
      );
      expect(args, 'fullScreen defaults to true and pins the canvas over the window').toMatch(
        /fullScreen\s*:\s*(false|\{\s*enable\s*:\s*false)/,
      );
      const before = code.slice(Math.max(0, index - 80), index);
      expect(before, 'every container is stage.own()ed').toMatch(/\bown\(|\bown\(\s*await\s*$/);
    }
    // The fireworks bundle and preset turn sounds on by default, with MP3s from particles.js.org.
    if (/fireworks\.create\(/.test(code)) {
      expect(code, 'fireworks.create(canvas, { sounds: false, ... })').toMatch(/\bsounds\s*:\s*false\b/);
    }
    if (/\bpreset\s*:[^\n]*['"]fireworks['"]/.test(code)) {
      expect(code, "preset 'fireworks' needs sounds: { enable: false }").toMatch(
        /\bsounds\s*:\s*\{\s*enable\s*:\s*false\b/,
      );
    }
    // The bundles' direct calls take a fixed id and a full-window canvas: use .create(canvas).
    expect(code, 'use confetti.create(canvas, ...)').not.toMatch(/(?<![.\w])(confetti|fireworks|ribbons)\s*\(/);
  });

  it.each(mains)('%s listens on its own canvas', (_name, src) => {
    const code = noStrings(strip(src));
    const raw = strip(src);
    if (/\binteractivity\s*:/.test(code)) {
      // The default, 'window', puts the listeners on the document.
      expect(raw, "interactivity sets detectsOn: 'canvas' or 'parent'").toMatch(
        /detectsOn\s*:\s*['"](canvas|parent)['"]/,
      );
    }
    expect(raw, "detectsOn 'window' follows the pointer over the whole gallery").not.toMatch(
      /detectsOn\s*:\s*['"]window/,
    );
  });
});

describe('tsparticles examples free what they start', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after/wait, not bare timers').not.toMatch(
      /(?<![.\w])set(Interval|Timeout)\s*\(/,
    );
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    for (const { args } of callArgs(code, '\\baddEventListener')) {
      expect(args, 'listeners pass { signal: stage.signal }').toMatch(/\bsignal\b/);
    }
    expect(code, 'elements go in the stage, which removes them').not.toMatch(
      /document\.(body|head|documentElement)\.(append|appendChild|prepend|insertBefore)\b/,
    );
    expect(code, 'set text with textContent').not.toMatch(/\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML/);
    const created = (code.match(/\bURL\.createObjectURL\s*\(/g) ?? []).length;
    const revoked = (code.match(/\bURL\.revokeObjectURL\s*\(/g) ?? []).length;
    expect(revoked, 'every blob: url is revoked').toBeGreaterThanOrEqual(created);
    // Sounds play audio in cards, where the gallery forbids it, and fetch remote MP3s.
    expect(code, 'sounds only ever switched off').not.toMatch(/\bsounds\s*:(?!\s*(false\b|\{\s*enable\s*:\s*false\b))/);
    if (name.endsWith('/main.ts')) {
      expect(code, 'main.ts builds on the shared stage').toMatch(/\bcreateStage\(/);
      expect(code, 'main.ts returns stage.dispose').toMatch(/return\s+stage\.dispose\b/);
    }
  });

  it.each(examples)('%s saves files only from a full-view button', (_name, src) => {
    const code = noStrings(strip(src));
    for (const m of code.matchAll(/\.download\s*=|\bdownload:/g)) {
      const before = code.slice(Math.max(0, m.index - 600), m.index);
      expect(before, 'the download link is made in a stage.button onClick').toMatch(/stage\.button\(/);
    }
  });
});

describe('tsparticles examples leave the page engine alone', () => {
  it.each(examples)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    // The page engine closed registration before any card loaded (shared/engine.ts).
    expect(code, 'register on freshEngine(), never on tsParticles').not.toMatch(
      /\btsParticles\.(pluginManager\.)?(register|add(Shape|Preset|Palette|Easing|Effect|ParticleUpdater|Plugin|ColorManager|Config))\b/,
    );
    expect(code, 'plugin loaders run once, in shared/engine.ts').not.toMatch(/\bload\w+\(\s*tsParticles\s*[,)]/);
    expect(code, 'the bundles are initialised in shared/engine.ts').not.toMatch(
      /\b(confetti|fireworks|ribbons|particles)\.init\(/,
    );
    expect(code, 'engine-wide listeners hear every card').not.toMatch(/\btsParticles\.(addEventListener|refresh)\(/);
    if (/\.pluginManager\.(register|add\w+)\(/.test(code)) {
      expect(code, 'registration happens on a freshEngine()').toMatch(/\bfreshEngine\(\)/);
    }
  });
});
