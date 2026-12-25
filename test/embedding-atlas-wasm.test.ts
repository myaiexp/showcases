// Embedding Atlas: indexes and layouts asked for together on a fresh page share one WebAssembly instance
import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it, vi } from 'vitest';

// The library's entry also loads its views, which need a page; the algorithms are in a chunk of their own.
vi.mock('embedding-atlas', () => import('../node_modules/embedding-atlas/dist/umap.js' as string));

const COUNT = 600;
const DIM = 24;
const data = Float32Array.from({ length: COUNT * DIM }, (_, i) => Math.sin(i * 12.9898) * 3);

it('an index made first still answers once a second one is ready', async () => {
  const { createNNDescent } = await import('../packages/embedding-atlas/shared/algorithms.ts');
  const [first, second] = await Promise.all([1, 2].map((seed) => createNNDescent(COUNT, DIM, data, { seed })));
  expect(Array.from(first!.queryByVector(data.slice(0, DIM), 5).indices)[0]).toBe(0);
  first!.destroy();
  second!.destroy();
});

it('no example calls the library’s own constructors, which do not wait for each other', () => {
  const root = path.join(import.meta.dirname, '../packages/embedding-atlas');
  const direct = globSync('{examples,shared}/**/*.ts', { cwd: root })
    .filter((f) => f !== 'shared/algorithms.ts')
    .filter((f) => /import (?!type)[^;]*\bcreate(NNDescent|UMAP|UMAPFromKNN)\b[^;]*from 'embedding-atlas'/.test(readFileSync(path.join(root, f), 'utf8')));
  expect(direct).toEqual([]);
});
