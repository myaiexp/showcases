// PlayCanvas entities are always built with an explicit app (packages/playcanvas/shared/app-of.ts)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSources } from './example-sources.ts';
import { callArgs, stripComments } from './source-text.ts';

/** Every `new Entity(...)` / `new pc.Entity(...)` built with fewer than two arguments. */
export function entitiesWithoutApp(src: string): string[] {
  const code = stripComments(src);
  return callArgs(code, 'new Entity')
    .filter(({ count }) => count < 2)
    .map(({ args }) => `new Entity(${args})`);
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
