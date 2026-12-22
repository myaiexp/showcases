// party.js examples stay offline, draw in their own pane and stop their effects on unmount
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { callArgs, stripComments, type Call } from './source-text.ts';

const EFFECTS = ['confetti', 'sparkles', 'createEffect'];

describe('party-js examples make no network requests', () => {
  const files = exampleSources('party-js');

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = stripComments(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    // An image shape given a string loads it; only data: URLs stay in the page.
    expect(code).not.toMatch(/\bimage\s*:\s*['"`](?!data:)/);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:)/);
  });
});

/**
 * Without `canvas`, party.js draws on a page-wide fullscreen overlay above the gallery, and an
 * effect that is never stopped keeps its pane's animation loop running after unmount.
 */
describe('party-js effects draw on the stage canvas and are owned', () => {
  const files = exampleSources('party-js');

  it.each(files)('%s', (_name, src) => {
    const code = stripComments(src);
    /** Calls of the imported function, not of a method that shares its name. */
    const calls = (name: string): Call[] => callArgs(code, name).filter(({ index }) => code[index - 1] !== '.');
    for (const name of EFFECTS) {
      for (const { args, index } of calls(name)) {
        const before = code.slice(Math.max(0, index - 40), index);
        expect(args, `${name}() at ${index} passes canvas`).toMatch(/\bcanvas\b/);
        expect(before, `${name}() at ${index} is stage.own()'d or returned`).toMatch(/(stage\.own\(\s*|\breturn\s+)$/);
      }
    }
    for (const { count, index } of calls('measureTarget')) {
      expect(count, `measureTarget() at ${index} gets the canvas`).toBeGreaterThan(1);
    }
    if (/setDefaultReducedMotion\(\s*['"]play['"]/.test(code)) {
      expect(code).toMatch(/setDefaultReducedMotion\(\s*['"]skip['"]/);
    }
  });
});
