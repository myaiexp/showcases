// A5 examples stay offline, clean up through the stage, and never hand a raw covering to a cell API
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

const strip = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Empties quoted strings, so a caption such as 'gridDisk(cell, 1)' is not taken for a call. */
const noStrings = (src: string): string => src.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''");

const sharedDir = join(import.meta.dirname, '../packages/a5/shared');
const shared: [string, string][] = readdirSync(sharedDir)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(sharedDir, f), 'utf8')]);
const examples = exampleSources('a5');

/**
 * Every map, dataset and cell is made in the page: land and countries are world-atlas JSON
 * bundled by Vite, points come from shared/random.ts. Any request or remote URL is a leak.
 */
describe('A5 examples make no network requests', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  it.each([...examples, ...shared])('%s', (_name, src) => {
    const code = strip(src);
    expect(code).not.toMatch(/(?<![\w$.])fetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bnew\s+(WebSocket|EventSource|Worker)\b|\bsendBeacon\b/);
    expect(code).not.toMatch(/https?:\/\//i);
    expect(code).not.toMatch(/['"`]\/\/[a-z0-9-]+\./i);
    expect(code).not.toMatch(/\.src\s*=\s*['"`](?!data:|blob:)/);
  });
});

/**
 * The functions that return a covering (compacted cells, then a compaction marker). Iterating one
 * directly treats the marker as a cell and mixed-resolution parents as single cells, which is what
 * the deck.gl gallery's gridDisk example did after the v1 bump.
 */
const COVERING_FNS = 'gridDisk|gridDiskVertex|sphericalCap|polygonToCells|cellToSubcells|compact|union|intersect|difference';

describe('A5 examples clean up and read coverings through the API', () => {
  it.each(examples)('%s', (name, src) => {
    const code = noStrings(strip(src));
    expect(code, 'animate with stage.frame, not requestAnimationFrame').not.toMatch(/\brequestAnimationFrame\s*\(/);
    expect(code, 'time with stage.every/after, not bare timers').not.toMatch(/(?<![.\w])set(Interval|Timeout)\s*\(/);
    expect(code, 'window timers outlive the card').not.toMatch(/window\.set(Interval|Timeout)\s*\(/);
    expect(code, 'listen on the map (onClick/onMove) or pass stage.signal').not.toMatch(
      /addEventListener\((?![^)]*signal)[^)]*\)\s*;/,
    );
    const loop = new RegExp(`(?:\\.\\.\\.|for\\s*\\(\\s*const\\s+\\w+\\s+of\\s+|new Set\\()\\s*(?:${COVERING_FNS})\\s*\\(`);
    expect(code, 'a covering ends in a compaction marker: uncompact() it before listing cells').not.toMatch(loop);
    if (name.endsWith('/main.ts')) {
      expect(code, 'mount returns stage.dispose (or a cleanup that calls it)').toMatch(/stage\.dispose/);
    }
  });
});
