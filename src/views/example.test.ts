// @vitest-environment happy-dom
// renderExample: loads that settle after teardown, the not-found and error pages, stopping the
// example, and the pager, docs links and source view around it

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

  it('links the pager to the neighbouring examples, and only to those that exist', async () => {
    vi.mocked(loadExamples).mockResolvedValue(['first', 'spin', 'last'].map((slug) => ({ ...entry, slug })));
    const pagerOf = async (slug: string): Promise<{ links: (string | null)[][]; text: string | null | undefined }> => {
      const teardown = renderExample(root, pkg, slug);
      await flush();
      const nav = root.querySelector('.sc-pager');
      const links = [...(nav?.querySelectorAll('a') ?? [])].map((a) => [a.textContent, a.getAttribute('href')]);
      teardown();
      return { links, text: nav?.querySelector('.dim')?.textContent };
    };
    const previous = (slug: string): string[] => ['← Previous', `#/demo-lib/${slug}`];
    const next = (slug: string): string[] => ['Next →', `#/demo-lib/${slug}`];
    expect(await pagerOf('first')).toEqual({ links: [next('spin')], text: '1 / 3' });
    expect(await pagerOf('spin')).toEqual({ links: [previous('first'), next('last')], text: '2 / 3' });
    expect(await pagerOf('last')).toEqual({ links: [previous('spin')], text: '3 / 3' });
  });

  it('lists every docs ref, linking only those the manifest gives an http(s) URL', async () => {
    const docs = ['pages/spin.md', 'pages/script.md', 'pages/unlisted.md'];
    vi.mocked(loadExamples).mockResolvedValue([{ ...entry, docs }]);
    vi.mocked(loadManifest).mockResolvedValue({
      ...manifest,
      files: {
        'pages/spin.md': { url: 'https://example.org/docs/spin', sha256: '' },
        'pages/script.md': { url: 'javascript:alert("https://example.org")', sha256: '' },
      },
    });
    renderExample(root, pkg, 'spin');
    await flush();
    const refs = root.querySelector('.sc-docs-refs');
    expect([...(refs?.querySelectorAll('li') ?? [])].map((li) => li.textContent)).toEqual(docs);
    const links = [...(refs?.querySelectorAll('a') ?? [])];
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['pages/spin.md', 'https://example.org/docs/spin'],
    ]);
  });

  it("shows the open example's source files under it", async () => {
    vi.mocked(loadSources).mockResolvedValue([{ name: 'main.ts', code: 'const spin = 1;' }]);
    renderExample(root, pkg, 'spin');
    // The highlighter is imported on first use, which takes over waitFor's 1 s on a busy machine.
    await vi.waitFor(() => expect(root.querySelector('.sources code')?.textContent).toBe('const spin = 1;'), 20_000);
    expect(loadSources).toHaveBeenCalledWith('demo-lib', 'spin');
  });
});
