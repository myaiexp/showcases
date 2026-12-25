// @vitest-environment happy-dom
// main.ts: each hash renders its view, and the view before it is torn down first

import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { findPackage, type PackageEntry } from './registry.ts';
import { renderExample } from './views/example.ts';
import { renderHome } from './views/home.ts';
import { renderPackage } from './views/package.ts';

vi.mock('./registry.ts', () => ({ findPackage: vi.fn() }));
vi.mock('./views/example.ts', () => ({ renderExample: vi.fn() }));
vi.mock('./views/home.ts', () => ({ renderHome: vi.fn() }));
vi.mock('./views/package.ts', () => ({ renderPackage: vi.fn() }));

const pkg = { slug: 'demo', name: 'Demo Lib' } as PackageEntry;
let root: HTMLElement;
/** Renders, teardowns and scrolls to the top, in the order main.ts caused them. */
let log: string[];
/** Every hashchange listener a test's main.ts added, removed after it: main.ts itself never stops. */
let added: EventListener[];

/** A stand-in view: logs its render, and logs its teardown under the same name. */
const view = (name: string) => (): (() => void) => {
  log.push(`render ${name}`);
  return () => void log.push(`teardown ${name}`);
};

/** Loads a fresh main.ts, as a page load at `hash` does. */
async function start(hash: string): Promise<void> {
  history.replaceState(null, '', hash);
  vi.resetModules();
  await import('./main.ts');
}

/** Moves to `hash` and tells the page once, whether or not the DOM also fires its own event. */
function go(hash: string): void {
  history.replaceState(null, '', hash);
  window.dispatchEvent(new Event('hashchange'));
}

beforeEach(() => {
  log = [];
  added = [];
  root = document.createElement('div');
  root.id = 'app';
  document.body.replaceChildren(root);
  document.title = '';
  const listen = window.addEventListener.bind(window);
  vi.spyOn(window, 'addEventListener').mockImplementation((type: string, fn: unknown, options?: unknown) => {
    if (type === 'hashchange') added.push(fn as EventListener);
    listen(type, fn as EventListener, options as AddEventListenerOptions);
  });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => void log.push('scroll to top'));
  vi.mocked(findPackage).mockImplementation((slug) => (slug === 'demo' ? pkg : undefined));
  vi.mocked(renderHome).mockImplementation(view('home'));
  vi.mocked(renderPackage).mockImplementation(view('package'));
  vi.mocked(renderExample).mockImplementation(view('example'));
});
afterEach(() => {
  for (const fn of added) window.removeEventListener('hashchange', fn);
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it('renders the view the page was opened at', async () => {
  await start('#/demo/spin');
  expect(log).toEqual(['scroll to top', 'render example']);
  expect(renderExample).toHaveBeenCalledWith(root, pkg, 'spin');
  expect(document.title).toBe('Demo Lib · Showcases');
});

it('tears each view down once, before the next one renders', async () => {
  await start('#/');
  go('#/demo');
  go('#/demo/spin');
  go('#/');
  expect(log).toEqual([
    'scroll to top',
    'render home',
    'teardown home',
    'scroll to top',
    'render package',
    'teardown package',
    'scroll to top',
    'render example',
    'teardown example',
    'scroll to top',
    'render home',
  ]);
});

it('tears down between two pages of the same view', async () => {
  await start('#/demo/spin');
  go('#/demo/bounce');
  expect(log.filter((l) => l !== 'scroll to top')).toEqual(['render example', 'teardown example', 'render example']);
  expect(renderExample).toHaveBeenLastCalledWith(root, pkg, 'bounce');
});

it('titles the page after the package, and home after the site', async () => {
  await start('#/demo');
  expect(renderPackage).toHaveBeenCalledWith(root, pkg);
  expect(document.title).toBe('Demo Lib · Showcases');
  go('#/');
  expect(renderHome).toHaveBeenCalledWith(root);
  expect(document.title).toBe('Showcases');
});

it('hands an unknown package to its view as undefined', async () => {
  await start('#/nope');
  expect(renderPackage).toHaveBeenCalledWith(root, undefined);
  expect(document.title).toBe('Not found · Showcases');
  go('#/nope/spin');
  expect(renderExample).toHaveBeenCalledWith(root, undefined, 'spin');
  expect(document.title).toBe('Not found · Showcases');
});

it('refuses a page with no #app element', async () => {
  root.remove();
  await expect(start('#/')).rejects.toThrow('no #app element');
});
