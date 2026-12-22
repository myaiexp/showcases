// @vitest-environment happy-dom
// renderExample: loads that settle after teardown, the not-found and error pages, and stopping the example

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type ExampleEntry, type PackageEntry, loadExamples, loadManifest, loadMount, loadSources } from '../registry.ts';
import type { Cleanup, DocsManifest, Mount } from '../types.ts';
import { renderExample } from './example.ts';

// The real registry globs every package in the repo; the view only needs its loaders.
vi.mock('../registry.ts', () => ({
  loadExamples: vi.fn(),
  loadManifest: vi.fn(),
  loadMount: vi.fn(),
  loadSources: vi.fn(),
}));

const pkg: PackageEntry = {
  slug: 'demo-lib',
  name: 'Demo Lib',
  npm: 'demo-lib',
  tagline: 'A library',
  category: 'Animation',
  homepage: 'https://example.org',
  docsUrl: 'https://example.org/docs',
  repo: 'https://example.org/repo',
  added: '2026-01-01',
  sections: ['Basics'],
  exampleCount: 1,
  showcaseCount: 0,
};
const entry: ExampleEntry = {
  pkg: 'demo-lib',
  slug: 'spin',
  kind: 'reference',
  title: 'Spin',
  summary: 'Spins a box',
  section: 'Basics',
  tags: [],
  docs: [],
  provenance: 'pure',
  added: '2026-01-01',
};
const manifest: DocsManifest = { fetched: null, sources: [], files: {} };

/** Lets every already-settled promise chain in the view run to its end. */
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

let root: HTMLElement;
let errors: ReturnType<typeof vi.spyOn>;
let cleanup: ReturnType<typeof vi.fn<Cleanup>>;
let mount: ReturnType<typeof vi.fn<Mount>>;

beforeEach(() => {
  root = document.createElement('div');
  cleanup = vi.fn<Cleanup>();
  mount = vi.fn<Mount>(() => cleanup);
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(loadExamples).mockResolvedValue([entry]);
  vi.mocked(loadManifest).mockResolvedValue(manifest);
  vi.mocked(loadMount).mockResolvedValue(mount);
  vi.mocked(loadSources).mockResolvedValue([]);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

/** Leaves the example the way main.ts does: teardown, then the next view fills the same root. */
function navigateAway(teardown: () => void): Element {
  teardown();
  const next = document.createElement('h1');
  root.replaceChildren(next);
  return next;
}

describe('renderExample', () => {
  it('leaves the next page alone when its load rejects after teardown', async () => {
    const load = Promise.withResolvers<ExampleEntry[]>();
    vi.mocked(loadExamples).mockReturnValue(load.promise);
    const next = navigateAway(renderExample(root, pkg, 'spin'));
    load.reject(new Error('chunk gone'));
    await flush();
    expect([...root.children]).toEqual([next]);
  });

  it('mounts nothing when its load resolves after teardown', async () => {
    const load = Promise.withResolvers<ExampleEntry[]>();
    vi.mocked(loadExamples).mockReturnValue(load.promise);
    const next = navigateAway(renderExample(root, pkg, 'spin'));
    load.resolve([entry]);
    await flush();
    expect([...root.children]).toEqual([next]);
    expect(loadMount).not.toHaveBeenCalled();
  });

  it('shows an error when its load rejects while the page is open', async () => {
    const err = new Error('offline');
    vi.mocked(loadManifest).mockRejectedValue(err);
    renderExample(root, pkg, 'spin');
    await flush();
    expect(root.querySelector('.sc-example-error')?.textContent).toBe('Could not load this example.');
    expect(errors).toHaveBeenCalledWith(err);
  });

  it('shows not-found for an unknown example slug', async () => {
    renderExample(root, pkg, 'nope');
    await flush();
    expect(root.textContent).toContain('No such example.');
    expect(loadMount).not.toHaveBeenCalled();
  });

  it('shows not-found for an unknown package without loading anything', () => {
    renderExample(root, undefined, 'spin');
    expect(root.textContent).toContain('No such package.');
    expect(loadExamples).not.toHaveBeenCalled();
  });

  it('mounts the example full size and stops it on teardown', async () => {
    const teardown = renderExample(root, pkg, 'spin');
    await flush();
    expect(root.querySelector('h1')?.textContent).toBe('Spin');
    const el = root.querySelector('[data-example="demo-lib/spin"]');
    expect(el).not.toBeNull();
    expect(mount).toHaveBeenCalledWith(el, expect.objectContaining({ preview: false }));
    expect(cleanup).not.toHaveBeenCalled();

    teardown();
    expect(cleanup).toHaveBeenCalledOnce();
    expect(errors).not.toHaveBeenCalled();
  });
});
