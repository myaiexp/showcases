// @vitest-environment happy-dom
// renderHome and its package cards: chips, search, sort, remembered filters, showcase titles

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PackageEntry } from '../registry.ts';

const pkg = (slug: string, more: Partial<PackageEntry> = {}): PackageEntry => ({
  slug,
  name: slug,
  npm: `${slug}-npm`,
  tagline: `About ${slug}`,
  category: 'Animation',
  homepage: 'https://example.org',
  docsUrl: 'https://example.org/docs',
  repo: 'https://example.org/repo',
  added: '2026-01-01',
  sections: [],
  exampleCount: 1,
  showcaseCount: 0,
  ...more,
});

// The real registry globs every package in the repo; the view only needs the list and the titles.
const registry = vi.hoisted(() => ({ packages: [] as PackageEntry[], loadShowcaseTitles: vi.fn() }));
vi.mock('../registry.ts', () => registry);

let root: HTMLElement;
let warnings: ReturnType<typeof vi.spyOn>;
let renderHome: (root: HTMLElement) => () => void;

beforeEach(async () => {
  registry.packages = [
    pkg('alpha', { added: '2026-01-03', exampleCount: 5 }),
    pkg('beta', { added: '2026-01-02', category: 'Audio', exampleCount: 9 }),
    pkg('gamma', { added: '2026-01-01', category: 'Audio', exampleCount: 2, showcaseCount: 2 }),
  ];
  registry.loadShowcaseTitles.mockResolvedValue(['First piece', 'Second piece']);
  warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
  root = document.createElement('div');
  // The filter state and the loaded titles are module-level: each test starts as a fresh visit.
  vi.resetModules();
  ({ renderHome } = await import('./home.ts'));
});

afterEach(() => {
  vi.restoreAllMocks();
  registry.loadShowcaseTitles.mockReset();
});

const cards = (): (string | null)[] => [...root.querySelectorAll('.sc-package-card .sc-card-title')].map((el) => el.textContent);
const chips = (): HTMLButtonElement[] => [...root.querySelectorAll<HTMLButtonElement>('.sc-chip')];
const activeChips = (): (string | null)[] => chips().filter((c) => c.classList.contains('active')).map((c) => c.textContent);
const clickChip = (label: string): void => chips().find((c) => c.textContent === label)!.click();
const searchBox = (): HTMLInputElement => root.querySelector('input[type="search"]')!;
const sortBox = (): HTMLSelectElement => root.querySelector('select')!;
const titlesLine = (): HTMLElement | null => root.querySelector('.sc-card-showcases');
/** Lets a settled load reach the card. */
const settle = (): Promise<void> => new Promise((done) => setTimeout(done));

function search(query: string): void {
  searchBox().value = query;
  searchBox().dispatchEvent(new Event('input'));
}

function sortBy(key: string): void {
  sortBox().value = key;
  sortBox().dispatchEvent(new Event('change'));
}

describe('renderHome', () => {
  it('counts the packages, showcases and reference examples in its heading', () => {
    renderHome(root);
    expect(root.querySelector('.sc-page-head p')?.textContent).toContain(
      '3 packages: 2 showcases and 16 reference examples.',
    );
  });

  it('shows every package, those with showcases first, under the All chip', () => {
    renderHome(root);
    expect(cards()).toEqual(['gamma', 'alpha', 'beta']);
    expect(chips().map((c) => c.textContent)).toEqual(['All', 'Animation', 'Audio']);
    expect(activeChips()).toEqual(['All']);
  });

  it('a chip filters by its category and becomes the only active one', () => {
    renderHome(root);
    clickChip('Audio');
    expect(cards()).toEqual(['gamma', 'beta']);
    expect(activeChips()).toEqual(['Audio']);
    clickChip('All');
    expect(cards()).toHaveLength(3);
    expect(activeChips()).toEqual(['All']);
  });

  it('search narrows the grid within the chosen category', () => {
    renderHome(root);
    search('ALPHA');
    expect(cards()).toEqual(['alpha']);
    clickChip('Audio');
    expect(cards()).toEqual([]);
    search('beta');
    expect(cards()).toEqual(['beta']);
  });

  it('sort reorders the grid', () => {
    renderHome(root);
    sortBy('name');
    expect(cards()).toEqual(['alpha', 'beta', 'gamma']);
    sortBy('examples');
    expect(cards()).toEqual(['beta', 'alpha', 'gamma']);
  });

  it('says when nothing matches, and recovers when the search is cleared', () => {
    renderHome(root);
    search('zzz');
    expect(cards()).toEqual([]);
    expect(root.querySelector('.sc-package-grid')?.textContent).toBe('No packages match.');
    search('');
    expect(cards()).toHaveLength(3);
    expect(root.textContent).not.toContain('No packages match.');
  });

  it('restores the search, category and sort when the reader comes back', () => {
    const leave = renderHome(root);
    clickChip('Audio');
    sortBy('examples');
    search('a');
    leave();
    root.replaceChildren();

    renderHome(root);
    expect(searchBox().value).toBe('a');
    expect(sortBox().value).toBe('examples');
    expect(activeChips()).toEqual(['Audio']);
    expect(cards()).toEqual(['beta', 'gamma']);
  });
});

describe('package cards', () => {
  it('link to the package and count what it holds', () => {
    registry.packages = [pkg('solo', { showcaseCount: 1, exampleCount: 1 }), pkg('plain', { exampleCount: 4 })];
    renderHome(root);
    const [solo, plain] = root.querySelectorAll<HTMLAnchorElement>('.sc-package-card');
    expect(solo!.getAttribute('href')).toBe('#/solo');
    expect(solo!.classList.contains('sc-package-card-featured')).toBe(true);
    expect(solo!.querySelector('.sc-card-stats')?.textContent).toBe('1 showcase1 reference example');
    expect(plain!.classList.contains('sc-package-card-featured')).toBe(false);
    expect(plain!.querySelector('.sc-card-stats')?.textContent).toBe('4 reference examples');
  });

  it('load showcase titles only for packages that have showcases', async () => {
    renderHome(root);
    await settle();
    expect(registry.loadShowcaseTitles.mock.calls.map(([p]) => p.slug)).toEqual(['gamma']);
    expect(root.querySelectorAll('.sc-card-showcases')).toHaveLength(1);
  });

  it('hold the titles line as loading until the titles arrive', async () => {
    const load = Promise.withResolvers<string[]>();
    registry.loadShowcaseTitles.mockReturnValue(load.promise);
    renderHome(root);
    const line = titlesLine()!;
    expect(line.classList.contains('sc-card-showcases-loading')).toBe(true);
    expect(line.textContent).toBe('');

    load.resolve(['First piece', 'Second piece']);
    await settle();
    expect(line.classList.contains('sc-card-showcases-loading')).toBe(false);
    expect(line.textContent).toBe('First piece · Second piece');
    expect(line.title).toBe('First piece\nSecond piece');
  });

  it('share one load between redraws that happen while it is pending', async () => {
    const load = Promise.withResolvers<string[]>();
    registry.loadShowcaseTitles.mockReturnValue(load.promise);
    renderHome(root);
    search('gamma');
    load.resolve(['First piece']);
    await settle();
    expect(titlesLine()?.textContent).toBe('First piece');
    expect(registry.loadShowcaseTitles).toHaveBeenCalledOnce();
  });

  it('show loaded titles at once on a redraw, without loading them again', async () => {
    renderHome(root);
    await settle();
    search('gamma');
    expect(titlesLine()?.textContent).toBe('First piece · Second piece');
    expect(titlesLine()?.classList.contains('sc-card-showcases-loading')).toBe(false);
    expect(registry.loadShowcaseTitles).toHaveBeenCalledOnce();
  });

  it('drop the titles line when the load fails, and load again on the next draw', async () => {
    const err = new Error('offline');
    registry.loadShowcaseTitles.mockRejectedValueOnce(err);
    renderHome(root);
    await settle();
    expect(titlesLine()).toBeNull();
    expect(cards()).toContain('gamma');
    expect(warnings).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('gamma'), err);

    search('gamma');
    expect(titlesLine()?.classList.contains('sc-card-showcases-loading')).toBe(true);
    await settle();
    expect(titlesLine()?.textContent).toBe('First piece · Second piece');
    expect(registry.loadShowcaseTitles).toHaveBeenCalledTimes(2);
  });
});
