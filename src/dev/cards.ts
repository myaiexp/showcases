// Dev-only card check: mounts chosen previews in fixed boxes, reports each one
//
// The gallery's PreviewHost lowers its live cap when frames are slow, which on a headless
// VPS browser (SwiftShader) leaves cards blank that mount fine. This page has no governor:
// it mounts every chosen example with `preview: true`, one at a time, into a 280x200 box
// and keeps them all live for a screenshot. Results are on the page and on
// `window.__cards` (`await __cards.done`, then `await __cards.unmount()` for cleanups).

import '../styles/app.css';
import { findPackage, loadExamples, loadMount } from '../registry.ts';
import type { Cleanup } from '../types.ts';
import { h } from '../ui/dom.ts';
import { parseCardsQuery, pickExamples } from './cards-query.ts';

type Status = 'OK' | 'EMPTY' | 'THROW' | 'CLEANUP-THROW';

interface CardResult {
  slug: string;
  status: Status;
  mountMs: number;
  error?: string;
}

interface CardsApi {
  done: Promise<CardResult[]>;
  results: CardResult[];
  /** Runs every cleanup; a card whose cleanup throws turns CLEANUP-THROW. */
  unmount(): Promise<CardResult[]>;
}

declare global {
  interface Window {
    __cards?: CardsApi;
  }
}

const root = document.getElementById('app');
if (!root) throw new Error('cards.html has no #app element');
const app = root;

const message = (err: unknown): string => (err instanceof Error ? err.message : String(err));
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Something drawn: any element with a size, or text. A bare zero-size canvas is empty. */
function looksEmpty(el: HTMLElement): boolean {
  if (el.textContent?.trim()) return false;
  return ![...el.querySelectorAll('*')].some((c) => {
    const r = c.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

/** Ends finite element animations so a screenshot shows where they land. */
function finishAnimations(el: HTMLElement): void {
  for (const a of el.getAnimations({ subtree: true })) {
    if (a.effect?.getComputedTiming().endTime === Infinity) continue;
    try {
      a.finish();
    } catch {
      // An animation that cannot finish keeps running: the card is judged as it is.
    }
  }
}

async function run(): Promise<CardResult[]> {
  const q = parseCardsQuery(location.search);
  const pkg = findPackage(q.pkg);
  if (!pkg) throw new Error(`No package "${q.pkg}"`);
  const examples = await loadExamples(pkg);
  const bySlug = new Map(examples.map((e) => [e.slug, e]));
  const slugs = pickExamples(
    examples.map((e) => e.slug),
    q,
  );
  document.title = `Cards: ${pkg.name}`;
  const summary = h('p', { class: 'dim', id: 'cards-summary' }, `Mounting ${slugs.length} cards…`);
  const grid = h('div', { class: 'sc-dev-cards' });
  app.replaceChildren(
    h('h1', {}, `${pkg.name}: ${slugs.length} of ${examples.length} cards from ${q.slugs.length ? 'slugs' : q.offset}`),
    summary,
    grid,
  );

  const results: CardResult[] = [];
  api.results = results;
  const cleanups = new Map<CardResult, Cleanup>();
  for (const slug of slugs) {
    const stage = h('div', { class: 'sc-stage' });
    const label = h('div', { class: 'sc-dev-label' }, `${slug} …`);
    grid.append(h('div', { class: 'sc-example-card sc-dev-card', 'data-slug': slug }, stage, label));
    const el = h('div', { class: 'sc-mount' });
    el.dataset['example'] = `${pkg.slug}/${slug}`;
    stage.append(el);
    const result: CardResult = { slug, status: 'OK', mountMs: 0 };
    const started = performance.now();
    try {
      if (bySlug.get(slug)?.audio) throw new Error('audio example: cards never mount it');
      const mount = await loadMount(pkg.slug, slug);
      cleanups.set(result, await mount(el, { preview: true, signal: new AbortController().signal }));
      result.mountMs = Math.round(performance.now() - started);
      await wait(q.settleMs);
      finishAnimations(el);
      if (looksEmpty(el)) result.status = 'EMPTY';
    } catch (err) {
      result.mountMs = Math.round(performance.now() - started);
      result.status = 'THROW';
      result.error = message(err);
    }
    results.push(result);
    label.textContent = `${slug} ${result.status} ${result.mountMs}ms${result.error ? `: ${result.error}` : ''}`;
    stage.parentElement?.setAttribute('data-status', result.status);
  }

  const count = (s: Status): number => results.filter((r) => r.status === s).length;
  summary.textContent = `${count('OK')} OK, ${count('EMPTY')} EMPTY, ${count('THROW')} THROW`;
  api.unmount = async () => {
    for (const [result, cleanup] of cleanups) {
      try {
        cleanup();
      } catch (err) {
        result.status = 'CLEANUP-THROW';
        result.error = message(err);
      }
    }
    cleanups.clear();
    grid.replaceChildren();
    summary.textContent = `Unmounted. ${count('CLEANUP-THROW')} CLEANUP-THROW`;
    return results;
  };
  return results;
}

const api: CardsApi = {
  done: Promise.resolve([]),
  results: [],
  unmount: async () => [],
};
window.__cards = api;
api.done = run().catch((err: unknown) => {
  app.replaceChildren(h('p', { class: 'sc-example-error' }, message(err)));
  throw err;
});
