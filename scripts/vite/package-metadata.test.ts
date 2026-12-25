// The built registry loads a package's metadata as one chunk, even with a top-level await in some example
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { packageMetadata } from './package-metadata.ts';

type Registry = typeof import('../../src/registry.ts');
interface Chunk {
  fileName: string;
  modules: string[];
  imports: string[];
}

const SRC = fileURLToPath(new URL('../../src/', import.meta.url));
let root: string;
let chunks: Chunk[];
let registry: Registry;
let entryFile: string;

function write(rel: string, text: string): void {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}
const meta = (title: string): string =>
  `import { defineMeta } from '@/types.ts';\nexport default defineMeta({ title: '${title}', section: 'S', tags: [], docs: [], blurb: '' });\n`;

beforeAll(async () => {
  root = mkdtempSync(path.join(tmpdir(), 'showcases-metadata-'));
  for (const pkg of ['alpha', 'beta']) {
    write(`packages/${pkg}/package.ts`, `import { definePackage } from '@/types.ts';\nexport default definePackage({ name: '${pkg}', sections: ['S'] });\n`);
    for (const ex of ['one', 'two', 'three']) {
      write(`packages/${pkg}/examples/${ex}/meta.ts`, meta(`${pkg} ${ex}`));
      write(`packages/${pkg}/examples/${ex}/main.ts`, `export default () => () => '${pkg} ${ex}';\n`);
    }
  }
  write('packages/alpha/examples/star/showcase.ts', meta('alpha star'));
  // Any top-level await in the graph makes Rolldown give each grouped dynamic entry a chunk of its own.
  write('packages/alpha/examples/star/main.ts', "const word = await Promise.resolve('star');\nexport default () => () => word;\n");
  const result = await build({
    configFile: false,
    root,
    logLevel: 'error',
    plugins: [packageMetadata],
    resolve: { alias: { '@/': SRC } },
    build: { outDir: 'dist', minify: false, modulePreload: false, rolldownOptions: { input: `${SRC}registry.ts`, preserveEntrySignatures: 'strict' } },
  });
  const output = (Array.isArray(result) ? result : [result]).flatMap((r) => ('output' in r ? r.output : []));
  chunks = output.flatMap((o) => (o.type === 'chunk' ? [{ fileName: o.fileName, modules: Object.keys(o.modules), imports: o.imports }] : []));
  const entry = output.find((o) => o.type === 'chunk' && o.isEntry)!;
  entryFile = entry.fileName;
  registry = (await import(/* @vite-ignore */ pathToFileURL(path.join(root, 'dist', entry.fileName)).href)) as Registry;
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('the built registry', () => {
  it('puts all of a package’s reference metadata in one chunk, and its showcases in another', () => {
    const holding = (pkg: string, file: string): Chunk[] => chunks.filter((c) => c.modules.some((m) => m.includes(`/packages/${pkg}/`) && m.endsWith(`/${file}`)));
    expect(holding('alpha', 'meta.ts')).toHaveLength(1);
    expect(holding('beta', 'meta.ts')).toHaveLength(1);
    expect(holding('alpha', 'showcase.ts')).toHaveLength(1);
    expect(holding('alpha', 'showcase.ts')[0]).not.toBe(holding('alpha', 'meta.ts')[0]);
  });

  it('writes no chunk without a module of its own (a one-line re-export)', () => {
    expect(chunks.filter((c) => c.modules.length === 0).map((c) => c.fileName)).toEqual([]);
  });

  it('loads no metadata with the app itself, though both use src/types.ts', () => {
    const loaded = new Set([entryFile]);
    for (const file of loaded) for (const i of chunks.find((c) => c.fileName === file)?.imports ?? []) loaded.add(i);
    const modules = chunks.filter((c) => loaded.has(c.fileName)).flatMap((c) => c.modules);
    expect(modules.some((m) => m.endsWith('/src/types.ts'))).toBe(true);
    expect(modules.filter((m) => /\/(meta|showcase)\.ts$/.test(m))).toEqual([]);
  });

  it('counts, titles and lists examples as before', async () => {
    expect(registry.packages.map((p) => [p.slug, p.exampleCount, p.showcaseCount])).toEqual([['alpha', 3, 1], ['beta', 3, 0]]);
    const [alpha, beta] = registry.packages;
    expect((await registry.loadExamples(alpha!)).map((e) => [e.slug, e.kind, e.title])).toEqual(
      expect.arrayContaining([['star', 'showcase', 'alpha star'], ['one', 'reference', 'alpha one'], ['three', 'reference', 'alpha three']]),
    );
    expect(await registry.loadExamples(beta!)).toHaveLength(3);
    expect(await registry.loadShowcaseTitles(alpha!)).toEqual(['alpha star']);
    expect(await registry.loadShowcaseTitles(beta!)).toEqual([]);
  });
});
