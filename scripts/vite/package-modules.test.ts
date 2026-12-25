// The built registry: the app lists no example, and each package's files hang off lazy modules of its own
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, createServer, type ViteDevServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { globInvalidate } from '../dev/glob-invalidate.ts';
import { packageModules } from './package-modules.ts';

type Registry = typeof import('../../src/registry.ts');
interface Chunk {
  fileName: string;
  modules: string[];
  imports: string[];
  dynamicImports: string[];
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
  root = mkdtempSync(path.join(tmpdir(), 'showcases-modules-'));
  for (const pkg of ['alpha', 'beta']) {
    write(`packages/${pkg}/package.ts`, `import { definePackage } from '@/types.ts';\nexport default definePackage({ name: '${pkg}', sections: ['S'] });\n`);
    for (const ex of ['one', 'two', 'three']) {
      write(`packages/${pkg}/examples/${ex}/meta.ts`, meta(`${pkg} ${ex}`));
      write(`packages/${pkg}/examples/${ex}/main.ts`, `export default () => () => '${pkg} ${ex}';\n`);
    }
  }
  write('packages/alpha/examples/star/showcase.ts', meta('alpha star'));
  write('packages/alpha/examples/star/style.css', '.star { color: gold; }\n');
  // Neither metadata file, so not an example: a folder half made.
  write('packages/alpha/examples/draft/notes.ts', 'export {};\n');
  // Any top-level await in the graph makes Rolldown give each grouped dynamic entry a chunk of its own.
  write('packages/alpha/examples/star/main.ts', "const word = await Promise.resolve('star');\nexport default () => () => word;\n");
  const result = await build({
    configFile: false,
    root,
    logLevel: 'error',
    plugins: [packageModules()],
    resolve: { alias: { '@/': SRC } },
    build: { outDir: 'dist', minify: false, modulePreload: false, rolldownOptions: { input: `${SRC}registry.ts`, preserveEntrySignatures: 'strict' } },
  });
  const output = (Array.isArray(result) ? result : [result]).flatMap((r) => ('output' in r ? r.output : []));
  chunks = output.flatMap((o) => (o.type === 'chunk' ? [{ fileName: o.fileName, modules: Object.keys(o.modules), imports: o.imports, dynamicImports: o.dynamicImports }] : []));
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

  /** The chunks that load with the app: the entry and what it imports statically. */
  const loadedAtStart = (): Chunk[] => {
    const loaded = new Set([entryFile]);
    for (const file of loaded) for (const i of chunks.find((c) => c.fileName === file)?.imports ?? []) loaded.add(i);
    return chunks.filter((c) => loaded.has(c.fileName));
  };

  it('lists no example’s files in what loads with the app, so its size does not grow with them', () => {
    const lazy = new Set(loadedAtStart().flatMap((c) => c.dynamicImports));
    const reached = chunks.filter((c) => lazy.has(c.fileName)).flatMap((c) => c.modules);
    expect(reached.some((m) => m.endsWith('?mounts'))).toBe(true);
    expect(reached.filter((m) => /\/examples\/[^/]+\/(main\.ts|.*\?raw)$/.test(m))).toEqual([]);
  });

  it('mounts an example, and rejects one that does not exist', async () => {
    const mount = await registry.loadMount('alpha', 'star');
    expect((mount as unknown as () => () => string)()()).toBe('star');
    await expect(registry.loadMount('alpha', 'nope')).rejects.toThrow('No example alpha/nope');
    await expect(registry.loadMount('nope', 'star')).rejects.toThrow('No example nope/star');
  });

  it('loads one example’s sources in reading order', async () => {
    const files = await registry.loadSources('alpha', 'star');
    expect(files.map((f) => f.name)).toEqual(['main.ts', 'style.css', 'showcase.ts']);
    expect(files[1]!.code).toBe('.star { color: gold; }\n');
    expect(await registry.loadSources('alpha', 'nope')).toEqual([]);
  });

  it('loads no metadata with the app itself, though both use src/types.ts', () => {
    const modules = loadedAtStart().flatMap((c) => c.modules);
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

describe('the dev server', () => {
  let server: ViteDevServer;
  const code = async (url: string): Promise<string> => (await server.transformRequest(url))!.code;
  const announce = (event: 'add' | 'change', rel: string): void => void server.watcher.emit(event, path.join(root, rel));

  beforeAll(async () => {
    server = await createServer({
      configFile: false,
      root,
      logLevel: 'error',
      appType: 'custom',
      plugins: [packageModules(), globInvalidate],
      resolve: { alias: { '@/': SRC } },
      optimizeDeps: { noDiscovery: true },
      server: { middlewareMode: true, ws: false, fs: { strict: false } },
    });
  });
  afterAll(() => server.close());

  it('counts an example added while it runs, and offers its files', async () => {
    expect(await code('virtual:example-counts')).toContain('"beta":{"reference":3,"showcase":0}');
    expect(await code('/packages/beta/package.ts?mounts')).not.toContain('four');
    write('packages/beta/examples/four/main.ts', 'export default () => () => 4;\n');
    write('packages/beta/examples/four/showcase.ts', meta('beta four'));
    announce('add', 'packages/beta/examples/four/main.ts');
    announce('add', 'packages/beta/examples/four/showcase.ts');
    await vi.waitFor(async () => {
      expect(await code('virtual:example-counts')).toContain('"beta":{"reference":3,"showcase":1}');
      expect(await code('/packages/beta/package.ts?mounts')).toContain('./examples/four/main.ts');
      expect(await code('/packages/beta/package.ts?sources')).toContain('./examples/four/showcase.ts');
    }, 20_000);
  });
});
