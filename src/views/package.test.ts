// @vitest-environment happy-dom
// renderPackage: loads that settle after teardown, batches, filter changes, and stopping previews

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type ExampleEntry, type PackageEntry, loadComparisons, loadExamples, loadMount } from '../registry.ts';
import type { ComparisonDef } from '../types.ts';
import { FakeObserver, resetObservers, setInRange, watched } from '../../test/fake-observer.ts';
import { renderPackage } from './package.ts';

// The real registry globs every package in the repo; the view only needs its loaders.
vi.mock('../registry.ts', () => ({ loadComparisons: vi.fn(), loadExamples: vi.fn(), loadMount: vi.fn() }));

/** Advances timers and frames by `ms`, settling promises on the way. */
const wait = async (ms: number): Promise<void> => void (await vi.advanceTimersByTimeAsync(ms));

// Each test has its own package: the view remembers a package's filter for the whole visit.
let nextPkg = 0;
let pkg: PackageEntry;
let root: HTMLElement;
let errors: ReturnType<typeof vi.spyOn>;
let teardown: (() => void) | undefined;
/** Mounts and cleanups per example slug. */
let mounts: string[];
let cleanups: string[];

const example = (slug: string, more: Partial<ExampleEntry> = {}): ExampleEntry => ({
  pkg: pkg.slug,
  slug,
  kind: 'reference',
  title: slug,
  summary: `About ${slug}`,
  section: 'Basics',
  tags: [],
  docs: [],
  provenance: 'pure',
  added: '2026-01-01',
  ...more,
});
const examples = (n: number, more: Partial<ExampleEntry> = {}): ExampleEntry[] =>
  Array.from({ length: n }, (_, i) => example(`ex-${i}`, more));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  resetObservers();
  mounts = [];
  cleanups = [];
  root = document.createElement('div');
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  pkg = {
    slug: `demo-${nextPkg++}`,
    name: 'Demo Lib',
    npm: 'demo-lib',
    tagline: 'A library',
    category: 'Animation',
    homepage: 'https://example.org',
    docsUrl: 'https://example.org/docs',
    repo: 'https://example.org/repo',
    added: '2026-01-01',
    sections: ['Basics', 'Advanced'],
    exampleCount: 1,
    showcaseCount: 0,
  };
  vi.mocked(loadExamples).mockResolvedValue([]);
  vi.mocked(loadComparisons).mockResolvedValue([]);
  vi.mocked(loadMount).mockImplementation((_pkg, slug) =>
    Promise.resolve(() => {
      mounts.push(slug);
      return () => void cleanups.push(slug);
    }),
  );
});

afterEach(() => {
  teardown?.();
  teardown = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

async function open(list: ExampleEntry[]): Promise<void> {
  vi.mocked(loadExamples).mockResolvedValue(list);
  teardown = renderPackage(root, pkg);
  await wait(0);
}

/** Leaves the page the way main.ts does: teardown, then the next view fills the same root. */
function navigateAway(): Element {
  teardown!();
  const next = document.createElement('h1');
  root.replaceChildren(next);
  return next;
}

const cards = (): string[] =>
  [...root.querySelectorAll('.sc-reference .sc-card-title')].map((el) => el.textContent ?? '');
const stageOf = (slug: string): Element =>
  [...root.querySelectorAll('.sc-card')].find((c) => c.querySelector('.sc-card-title')?.textContent === slug)!
    .querySelector('.sc-stage')!;
const sentinel = (): Element => root.querySelector('.sc-sentinel')!;

async function search(query: string): Promise<void> {
  const input = root.querySelector<HTMLInputElement>('input[type="search"]')!;
  input.value = query;
  input.dispatchEvent(new Event('input'));
  await wait(0);
}

describe('renderPackage loading', () => {
  it('shows not-found for an unknown package without loading anything', () => {
    renderPackage(root, undefined);
    expect(root.textContent).toContain('No such package.');
    expect(loadExamples).not.toHaveBeenCalled();
  });

  it('shows showcases apart from the reference examples, grouped by section', async () => {
    await open([example('hero', { kind: 'showcase' }), example('one'), example('two', { section: 'Advanced' }), example('three')]);
    expect([...root.querySelectorAll('.sc-showcases .sc-card-title')].map((el) => el.textContent)).toEqual(['hero']);
    const sections = [...root.querySelectorAll('.sc-sections section')].map((s) => [
      s.querySelector('h2')?.textContent,
      [...s.querySelectorAll('.sc-card-title')].map((el) => el.textContent),
    ]);
    expect(sections).toEqual([
      ['Basics', ['one', 'three']],
      ['Advanced', ['two']],
    ]);
  });

  it('shows an error when its load rejects while the page is open', async () => {
    const err = new Error('offline');
    vi.mocked(loadExamples).mockRejectedValue(err);
    teardown = renderPackage(root, pkg);
    await wait(0);
    expect(root.querySelector('.sc-example-error')?.textContent).toBe('Could not load examples.');
    expect(errors).toHaveBeenCalledWith(err);
  });

  it.each(['resolves', 'rejects'])('leaves the next page alone when its load %s after teardown', async (how) => {
    const load = Promise.withResolvers<ExampleEntry[]>();
    vi.mocked(loadExamples).mockReturnValue(load.promise);
    teardown = renderPackage(root, pkg);
    const next = navigateAway();
    if (how === 'resolves') load.resolve(examples(3));
    else load.reject(new Error('chunk gone'));
    await wait(0);
    expect([...root.children]).toEqual([next]);
    // No card of the closed page is waiting to scroll into view.
    expect(watched()).toEqual([]);
  });

  it('adds community links to the open page, never to the page after it', async () => {
    const link = { title: 'Theirs', author: 'A', sourceUrl: 'https://example.org/x', notes: 'n' } as ComparisonDef;
    vi.mocked(loadComparisons).mockResolvedValue([link]);
    await open(examples(1));
    expect(root.querySelector('.sc-community a')?.textContent).toBe('Theirs');

    const late = Promise.withResolvers<ComparisonDef[]>();
    vi.mocked(loadComparisons).mockReturnValue(late.promise);
    teardown!();
    await open(examples(1));
    const next = navigateAway();
    late.resolve([link]);
    await wait(0);
    expect([...root.children]).toEqual([next]);
  });

  it('keeps the gallery when only the comparisons fail', async () => {
    vi.mocked(loadComparisons).mockRejectedValue(new Error('offline'));
    await open(examples(2));
    expect(cards()).toHaveLength(2);
    expect(root.querySelector('.sc-example-error')).toBeNull();
    expect(errors).toHaveBeenCalledOnce();
  });
});

describe('renderPackage batches', () => {
  it('adds one batch per approach to the bottom, in order', async () => {
    const list = examples(60);
    await open(list);
    expect(cards()).toHaveLength(24);

    setInRange(sentinel(), true);
    expect(cards()).toHaveLength(48);
    // The new cards push the sentinel back out of range.
    setInRange(sentinel(), false);
    await wait(0);
    expect(cards()).toHaveLength(48);

    setInRange(sentinel(), true);
    expect(cards()).toEqual(list.map((e) => e.slug));
  });

  it('keeps loading to the end while the bottom stays in range, then stops watching it', async () => {
    const list = examples(100);
    await open(list);
    setInRange(sentinel(), true);
    await wait(10);
    expect(cards()).toEqual(list.map((e) => e.slug));
    expect(watched()).not.toContain(sentinel());
  });

  it('adds no more cards after teardown', async () => {
    await open(examples(60));
    const bottom = sentinel();
    const page = [...root.children];
    teardown!();
    setInRange(bottom, true);
    await wait(10);
    expect([...root.children]).toEqual(page);
    expect(cards()).toHaveLength(24);
  });
});

describe('renderPackage filter and previews', () => {
  it('a filter change stops only the reference previews', async () => {
    await open([example('hero', { kind: 'showcase' }), ...examples(30)]);
    setInRange(stageOf('hero'), true);
    setInRange(stageOf('ex-3'), true);
    await wait(1000);
    expect([...mounts].sort()).toEqual(['ex-3', 'hero']);

    await search('ex-29');
    expect(cleanups).toEqual(['ex-3']);
    expect(cards()).toEqual(['ex-29']);
    expect(stageOf('hero').querySelector('.sc-mount')).not.toBeNull();
    expect(root.querySelector('.sc-count')?.textContent).toBe('1 of 30 reference examples');
  });

  it('a filter change drops the old list’s remaining batches', async () => {
    await open([...examples(60), example('odd-one')]);
    const old = sentinel();
    await search('odd');
    // A batch added after this would go into detached grids, unseen but registered for previews.
    expect(watched()).not.toContain(old);
    setInRange(old, true);
    await wait(10);
    expect(cards()).toEqual(['odd-one']);
  });

  it('says when nothing matches, and recovers when the search is cleared', async () => {
    await open(examples(30));
    await search('zzz');
    expect(cards()).toEqual([]);
    expect(root.querySelector('.sc-sections')?.textContent).toBe('No examples match.');
    await search('');
    expect(cards()).toHaveLength(24);
  });

  it('restores the search when the reader comes back to the package', async () => {
    await open(examples(30));
    await search('ex-29');
    navigateAway();
    await open(examples(30));
    expect(root.querySelector<HTMLInputElement>('input[type="search"]')?.value).toBe('ex-29');
    expect(cards()).toEqual(['ex-29']);
  });

  it('teardown stops every running preview', async () => {
    await open([example('hero', { kind: 'showcase' }), example('one')]);
    setInRange(stageOf('hero'), true);
    setInRange(stageOf('one'), true);
    await wait(1000);
    expect(mounts).toHaveLength(2);
    teardown!();
    expect([...cleanups].sort()).toEqual(['hero', 'one']);
  });
});
