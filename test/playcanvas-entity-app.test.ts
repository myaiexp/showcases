// PlayCanvas entities are always built with an explicit app (packages/playcanvas/shared/app-of.ts)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';

/** Top-level argument count of the call whose `(` is at `open`. Skips strings and nesting. */
function argCount(src: string, open: number): number {
  let depth = 0;
  let commas = 0;
  let empty = true;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') {
      const close = src.indexOf(c, i + 1);
      i = close === -1 ? src.length : close;
      empty = false;
      continue;
    }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') {
      depth--;
      if (depth === 0) return empty ? 0 : commas + 1;
    } else if (c === ',' && depth === 1) commas++;
    else if (depth === 1 && c !== undefined && /\S/.test(c)) empty = false;
  }
  return -1;
}

/** Every `new Entity(...)` / `new pc.Entity(...)` built with fewer than two arguments. */
export function entitiesWithoutApp(src: string): string[] {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const out: string[] = [];
  for (const m of code.matchAll(/new\s+(?:pc\.)?Entity\s*\(/g)) {
    const open = (m.index ?? 0) + m[0].length - 1;
    if (argCount(code, open) < 2) out.push(code.slice(m.index, code.indexOf(')', open) + 1));
  }
  return out;
}

const sharedDir = join(import.meta.dirname, '../packages/playcanvas/shared');
const shared: [string, string][] = readdirSync(sharedDir)
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [`shared/${f}`, readFileSync(join(sharedDir, f), 'utf8')]);

describe('playcanvas entities name their app', () => {
  it('spots a missing app, and only that', () => {
    expect(entitiesWithoutApp("const a = new pc.Entity('box');\nconst b = new pc.Entity();")).toHaveLength(2);
    expect(entitiesWithoutApp("new pc.Entity(`row ${f(1, 2)}`, app); new Entity('x', appOf(p))")).toEqual([]);
    expect(entitiesWithoutApp("// new pc.Entity('in a comment')\n/** `new pc.Entity(name)` */")).toEqual([]);
  });

  const files = [...exampleSources('playcanvas'), ...shared];
  it('finds the sources', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each(files)('%s', (_name, src) => {
    expect(entitiesWithoutApp(src)).toEqual([]);
  });
});
