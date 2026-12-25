// The registry's path logic: package slug, mount, source and manifest lookup, source order
import { describe, expect, it, vi } from 'vitest';
import { manifestFrom, mountFrom, packageOf, sortSources, sourcesFrom } from './registry-paths.ts';
import type { DocsManifest, Mount } from './types.ts';

it('reads the package from a path', () => {
  expect(packageOf('/packages/3d-force-graph/package.ts')).toBe('3d-force-graph');
});

describe('mountFrom', () => {
  const mount: Mount = () => () => {};
  const other = vi.fn(() => Promise.resolve(mount));
  const loaders = {
    './examples/arc/main.ts': () => Promise.resolve(mount),
    './examples/chord/main.ts': other,
  };

  it('loads the named example and no other', async () => {
    await expect(mountFrom(loaders, 'd3', 'arc')).resolves.toBe(mount);
    expect(other).not.toHaveBeenCalled();
  });

  it('rejects, rather than throwing, for an example that does not exist', async () => {
    const result = mountFrom(loaders, 'd3', 'nope');
    await expect(result).rejects.toThrow('No example d3/nope');
  });
});

describe('sourcesFrom', () => {
  const loaders = {
    './examples/arc/main.ts': () => Promise.resolve('arc'),
    './examples/arc/style.css': () => Promise.resolve('css'),
    './examples/arc-2/main.ts': () => Promise.reject(new Error('not asked for')),
  };

  it('loads the files of one example, not of one whose slug starts the same', async () => {
    await expect(sourcesFrom(loaders, 'arc')).resolves.toEqual([
      { name: 'main.ts', code: 'arc' },
      { name: 'style.css', code: 'css' },
    ]);
  });
});

describe('manifestFrom', () => {
  const manifest: DocsManifest = { fetched: '2026-01-01T00:00:00Z', sources: [], files: { 'a.md': { url: 'u', sha256: 's' } } };
  const loaders = { '/packages/d3/docs/MANIFEST.json': () => Promise.resolve(manifest) };

  it("loads the package's manifest", async () => {
    await expect(manifestFrom(loaders, 'd3')).resolves.toBe(manifest);
  });

  it('is an empty manifest for a package whose docs are not vendored', async () => {
    await expect(manifestFrom(loaders, 'gsap')).resolves.toEqual({ fetched: null, sources: [], files: {} });
  });
});

describe('sortSources', () => {
  const order = (...names: string[]) => sortSources(names.map((name) => ({ name, code: '' }))).map((f) => f.name);

  it('opens a raylib example on its C program', () => {
    expect(order('meta.ts', 'main.ts', 'shapes.h', 'main.c')).toEqual(['main.c', 'main.ts', 'shapes.h', 'meta.ts']);
  });

  it('opens a HyperFrames example on its composition', () => {
    expect(order('main.ts', 'meta.ts', 'composition.html')).toEqual(['composition.html', 'main.ts', 'meta.ts']);
  });

  it('puts helper files between main.ts and the metadata of a showcase, by name', () => {
    expect(order('style.css', 'showcase.ts', 'art.ts', 'main.ts', 'controls.ts')).toEqual([
      'main.ts',
      'art.ts',
      'controls.ts',
      'style.css',
      'showcase.ts',
    ]);
  });

  it('keeps each file with its own code', () => {
    const files = [
      { name: 'meta.ts', code: 'meta' },
      { name: 'main.ts', code: 'main' },
    ];
    expect(sortSources(files)).toEqual([files[1], files[0]]);
  });
});
