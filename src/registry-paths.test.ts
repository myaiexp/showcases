// The registry's path logic: slugs, per-package counts, mount and manifest lookup, source order
import { describe, expect, it, vi } from 'vitest';
import { countByPackage, manifestFrom, mountFrom, slugsOf, sortSources } from './registry-paths.ts';
import type { DocsManifest, Mount } from './types.ts';

describe('slugsOf', () => {
  it('reads the package and example from a path inside an example', () => {
    expect(slugsOf('/packages/raylib/examples/analog-clock/main.c')).toEqual({ pkg: 'raylib', example: 'analog-clock' });
  });

  it.each(['/packages/raylib/package.ts', '/packages/raylib/docs/MANIFEST.json', '/packages/raylib/comparisons/clock.ts'])(
    'names no example for %s',
    (path) => {
      expect(slugsOf(path)).toEqual({ pkg: 'raylib', example: undefined });
    },
  );
});

describe('countByPackage', () => {
  it('counts one file name per package, keeping slugs that share a prefix apart', () => {
    const paths = {
      '/packages/force-graph/examples/a/meta.ts': 0,
      '/packages/force-graph/examples/a/main.ts': 0,
      '/packages/force-graph/examples/b/meta.ts': 0,
      '/packages/force-graph/examples/c/showcase.ts': 0,
      '/packages/3d-force-graph/examples/a/meta.ts': 0,
      '/packages/3d-force-graph/examples/a/not-meta.ts': 0,
    };
    const counts = countByPackage(paths, 'meta.ts');
    expect([...countByPackage(paths, 'showcase.ts')]).toEqual([['force-graph', 1]]);
    expect([...counts]).toEqual([
      ['force-graph', 2],
      ['3d-force-graph', 1],
    ]);
  });

  it('has no entry for a package without paths', () => {
    expect(countByPackage({}, 'meta.ts').get('d3')).toBeUndefined();
  });
});

describe('mountFrom', () => {
  const mount: Mount = () => () => {};
  const other = vi.fn(() => Promise.resolve(mount));
  const loaders = {
    '/packages/d3/examples/arc/main.ts': () => Promise.resolve(mount),
    '/packages/d3/examples/chord/main.ts': other,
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
