// Tests the pasted-code patterns: each must know the original in src/ it guards, and leave its use alone
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pastesSeeded, pastesStage, renamesSeeded, writesFormatHeader } from './pasted-code.ts';

/** The original in src/, so a rewrite there that a pattern no longer matches fails here. */
const original = (path: string): string => readFileSync(join(import.meta.dirname, '../src', path), 'utf8');

describe('pastesSeeded', () => {
  it.each([
    ['src/random.ts itself', original('random.ts')],
    ['capital hex digits', 'a = (a + 0x6D2B79F5) | 0;'],
    ['the number in decimal', 'a = (a + 1831565813) | 0;'],
  ])('finds %s', (_name, src) => expect(pastesSeeded(src)).toBe(true));

  it.each([
    ['its use', "import { seeded } from '@/random.ts';\nconst random = seeded(7);"],
    ['a longer number', 'const id = 18315658130;'],
  ])('leaves %s alone', (_name, src) => expect(pastesSeeded(src)).toBe(false));
});

describe('renamesSeeded', () => {
  it.each([
    ['an alias', "import { seeded as rand } from '@/random.ts';"],
    ['an alias of an older generator', "import { seededLcg as rand } from '@/random.ts';"],
    ['a second seeded', 'function seeded(n: number) {}'],
    ['a second rng', 'export function rng(n: number) {}'],
    ['a prng', 'function prng(n: number) {}'],
  ])('finds %s', (_name, src) => expect(renamesSeeded(src)).toBe(true));

  it.each([
    ['a plain import', "import { seeded, seededLcg } from '@/random.ts';"],
    ['a generator named for what differs', 'function seededWalk(n: number) {}'],
  ])('leaves %s alone', (_name, src) => expect(renamesSeeded(src)).toBe(false));
});

describe('pastesStage', () => {
  it.each([
    ["the chrome's control bar", original('stage/chrome.ts')],
    ['the bound controls', original('ui/bound-controls.ts')],
    ['one wrapper', 'const button = (label: string, o: Options) => controls.button(bar, { ...o, label, signal });'],
  ])('finds %s', (_name, src) => expect(pastesStage(src)).toBe(true));

  it.each([
    ['their use', 'const chrome = createChrome(el, ctx);\nconst c = boundControls(chrome.bar, signal);'],
    ['a flex row of its own', "row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 16px';"],
    ['one control with its own label', "button(bar, { label: 'Play', signal, onClick })"],
  ])('leaves %s alone', (_name, src) => expect(pastesStage(src)).toBe(false));
});

describe('writesFormatHeader', () => {
  it.each([
    ['the GLB writer', original('assets/gltf/pack.ts')],
    ['the WAV writer', original('assets/wav.ts')],
    ['the GLB magic number in capitals', 'view.setUint32(0, 0x46546C67, true);'],
    ['a whole WAV header in one string', "const head = 'RIFF....WAVEfmt ';"],
    ['RIFF as a big-endian number', 'view.setUint32(0, 0x52494646);'],
    ['RIFF as a little-endian number', 'view.setUint32(0, 0x46464952, true);'],
  ])('finds %s', (_name, src) => expect(writesFormatHeader(src)).toBe(true));

  it.each([
    ['their use', 'const url = blobUrl(wavBlob(samples, 44100)); const glb = packGlb(json, bin);'],
    ['a caption that names the format', "say('A WAV file is a RIFF container');"],
  ])('leaves %s alone', (_name, src) => expect(writesFormatHeader(src)).toBe(false));
});
