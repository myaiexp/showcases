// party.js examples stay offline, draw in their own pane and stop their effects on unmount
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/** The argument text of the call whose "(" is at `open`, up to its matching ")". */
function callArgs(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === '(' || ch === '{' || ch === '[') depth++;
    else if (ch === ')' || ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) return src.slice(open + 1, i);
    }
  }
  return src.slice(open + 1);
}

/** Whether `args` has a comma at the top level (a second argument). */
function hasSecondArg(args: string): boolean {
  let depth = 0;
  for (const ch of args) {
    if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    else if (ch === ',' && depth === 0) return true;
  }
  return false;
}

const strip = (src: string): string => src.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const EFFECT_CALL = /(?<![.\w])(confetti|sparkles|createEffect)\(/g;

describe('party-js examples make no network requests', () => {
  const files = exampleSources('party-js');

  it('finds the examples', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s', (_name, src) => {
    const code = strip(src);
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
    const code = strip(src);
    for (const m of code.matchAll(EFFECT_CALL)) {
      const at = m.index;
      const before = code.slice(Math.max(0, at - 40), at);
      if (/\bfunction\s+$/.test(before)) continue; // a declaration, not a call
      const args = callArgs(code, at + m[0].length - 1);
      expect(args, `${m[1]}() at ${at} passes canvas`).toMatch(/\bcanvas\b/);
      expect(before, `${m[1]}() at ${at} is stage.own()'d or returned`).toMatch(/(stage\.own\(\s*|\breturn\s+)$/);
    }
    for (const m of code.matchAll(/(?<![.\w])measureTarget\(/g)) {
      const args = callArgs(code, m.index + m[0].length - 1);
      expect(hasSecondArg(args), `measureTarget() at ${m.index} gets the canvas`).toBe(true);
    }
    if (/setDefaultReducedMotion\(\s*['"]play['"]/.test(code)) {
      expect(code).toMatch(/setDefaultReducedMotion\(\s*['"]skip['"]/);
    }
  });
});
