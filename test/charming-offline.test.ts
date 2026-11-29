// Charming examples stay offline, own their renderers and animate only through the stage
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const RENDERER = /\bcm\.(canvas|webgl|terminal)\s*\(/g;
/** Empties quoted strings, so a label such as 'cm.terminal()' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"/g, "''");

describe('charming examples make no network requests', () => {
  const files = exampleSources('charming');

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/https?:\/\/(?!www\.w3\.org\/)/i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:)/);
    expect(code).not.toMatch(/\bhref\s*:\s*['"`](?!#|data:)/);
  });
});

/**
 * A renderer that is never freed keeps its WebGL context (browsers cap them at ~16) or its
 * terminal grid in the shared WASM memory, and a bare animation frame outlives the card.
 */
describe('charming examples clean up', () => {
  const files = exampleSources('charming');

  it.each(files)('%s', (_name, src) => {
    const code = noStrings(strip(src));
    for (const m of code.matchAll(RENDERER)) {
      const before = code.slice(Math.max(0, m.index - 30), m.index);
      expect(before, `cm.${m[1]}() at ${m.index} is stage.own()'d`).toMatch(/stage\.own\(\s*$/);
    }
    expect(code, 'animate with stage.loop, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window.setInterval/setTimeout outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
  });
});
