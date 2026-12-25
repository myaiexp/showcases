// Tests for the bundled font faces: what loadFaces adds, shares, reports and retries
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

let down: Set<string>;
let made: { family: string; src: string; descriptors: Record<string, string>; loaded: boolean }[];
let fonts: Set<unknown>;

beforeEach(() => {
  vi.resetModules();
  down = new Set();
  made = [];
  fonts = new Set();
  vi.stubGlobal('document', { fonts });
  vi.stubGlobal('FontFace', class {
    loaded = false;
    family: string;
    src: string;
    descriptors: Record<string, string>;
    constructor(family: string, src: string, descriptors: Record<string, string>) {
      this.family = family;
      this.src = src;
      this.descriptors = descriptors;
      made.push(this);
    }
    async load(): Promise<unknown> {
      // Safari keeps the fallback's widths for a face added after it loaded.
      expect(fonts.has(this), 'added before it loads').toBe(true);
      if ([...down].some((url) => this.src.includes(url))) throw new Error('network error');
      this.loaded = true;
      return this;
    }
  });
});
afterEach(() => vi.unstubAllGlobals());

const face = (url: string, weight = '400') => ({ url, weight });

it('adds each face under its family, with its weight, style and range', async () => {
  const { loadFaces } = await import('./fonts.ts');
  await loadFaces({ Body: [face('a.woff2'), { url: 'b.woff2', weight: '700', style: 'italic', unicodeRange: 'U+0-FF' }] });
  expect(made).toMatchObject([
    { family: 'Body', src: 'url("a.woff2")', descriptors: { weight: '400' }, loaded: true },
    { family: 'Body', src: 'url("b.woff2")', descriptors: { weight: '700', style: 'italic', unicodeRange: 'U+0-FF' }, loaded: true },
  ]);
  expect(fonts.size).toBe(2);
});

it('loads a face once for the page, whichever galleries ask', async () => {
  const { loadFaces } = await import('./fonts.ts');
  await Promise.all([loadFaces({ Inter: [face('i.woff2')] }), loadFaces({ Inter: [face('i.woff2')], Lora: [face('l.woff2')] })]);
  await loadFaces({ Inter: [face('i.woff2')] });
  expect(made.map((f) => f.family)).toEqual(['Inter', 'Lora']);
});

it('loads the rest when one fails, names the failure, and tries only that one again', async () => {
  const { loadFaces } = await import('./fonts.ts');
  const families = { Lora: [face('regular.woff2'), face('bold.woff2', '700')] };
  down.add('regular.woff2');
  await expect(loadFaces(families)).rejects.toThrow('Lora 400: Error: network error');
  expect([...fonts]).toEqual([expect.objectContaining({ src: 'url("bold.woff2")', loaded: true })]);
  down.clear();
  await loadFaces(families);
  expect(made).toHaveLength(3);
  expect(fonts.size).toBe(2);
});

it('has the bundled families', async () => {
  const { CAVEAT, INTER, KALAM, LORA } = await import('./fonts.ts');
  for (const f of [INTER, ...Object.values(LORA), ...Object.values(KALAM), ...Object.values(CAVEAT)]) expect(f.url).toContain('.woff2');
  expect([INTER.weight, LORA.italic.style]).toEqual(['100 900', 'italic']);
});
