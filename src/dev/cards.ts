// Dev-only card check: mounts chosen previews in fixed boxes, reports each one
//
// The gallery's PreviewHost lowers its live cap when frames are slow, which on a headless
// VPS browser (SwiftShader) leaves cards blank that mount fine. This page has no governor:
// it mounts every chosen example with `preview: true`, one at a time, into a 280x200 box
// (560x320 for a showcase, its gallery size)
// and keeps them all live for a screenshot, or at most `&keep=N` of them (older cards are
// cleaned up first, so a heavy gallery fits the browser). Results are on the page and on
// `window.__cards` (`await __cards.done`, then `await __cards.unmount()` for cleanups), with
// each card's console errors, error events and rejections, and its console warnings kept apart
// (`&warn=fail` turns a card that warned WARN); scripts/dev/cards-snapshot.ts reads them from there.

import '../styles/app.css';
import '../styles/tiers.css';
import { findPackage, loadExamples, loadMount } from '../registry.ts';
import { h } from '../ui/dom.ts';
import { CardErrors } from './card-errors.ts';
import { parseCardsQuery, pickExamples } from './cards-query.ts';
import { LiveCards } from './live-cards.ts';

type Status = 'OK' | 'WARN' | 'EMPTY' | 'THROW' | 'CLEANUP-THROW';

interface CardResult {
  slug: string;
  status: Status;
  mountMs: number;
  error?: string;
  /** console.error calls, error events and rejections while it mounted, settled or cleaned up. */
  errors?: string[];
  /** console.warn calls in the same window. */
  warnings?: string[];
}

interface CardsApi {
  done: Promise<CardResult[]>;
  results: CardResult[];
  /** How many cards this page mounts; null until the gallery has loaded. */
  total: number | null;
  /** True once every card has been judged (`done` as a value a script can poll). */
  finished: boolean;
  /** Errors outside any card's mount, settle or cleanup. */
  pageErrors: string[];
  /** console.warn calls outside any card. */
  pageWarnings: string[];
  /** Set when the page itself failed (no such package or example); no cards ran. */
  failed: string | null;
  /** Runs every cleanup still pending; a card whose cleanup throws turns CLEANUP-THROW. */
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
const errors = new CardErrors();
errors.install(window);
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
  api.total = slugs.length;
  const summary = h('p', { class: 'dim', id: 'cards-summary' }, `Mounting ${slugs.length} cards…`);
  const grid = h('div', { class: 'sc-dev-cards' });
  app.replaceChildren(
    h(
      'h1',
      {},
      `${pkg.name}: ${slugs.length} of ${examples.length} cards from ${q.slugs.length ? 'slugs' : q.offset}` +
        (q.keep === null ? '' : `, ${q.keep} live at a time`),
    ),
    summary,
    grid,
  );

  const results: CardResult[] = [];
  api.results = results;
  const labels = new Map<CardResult, HTMLElement>();
  const show = (result: CardResult): void => {
    const label = labels.get(result);
    if (!label) return;
    const warned = result.warnings?.length ?? 0;
    label.textContent =
      `${result.slug} ${result.status} ${result.mountMs}ms` +
      (warned ? `, ${warned} warning${warned === 1 ? '' : 's'}` : '') +
      (result.error ? `: ${result.error}` : '');
    label.parentElement?.setAttribute('data-status', result.status);
  };
  const live = new LiveCards<CardResult>(q.keep, (result, err) => {
    result.status = 'CLEANUP-THROW';
    result.error = message(err);
  });
  const release = (released: CardResult[]): void => {
    for (const result of released) {
      labels.get(result)?.parentElement?.querySelector('.sc-stage')?.replaceChildren(
        h('p', { class: 'dim' }, 'released'),
      );
      show(result);
    }
  };
  for (const slug of slugs) {
    release(live.makeRoom());
    const stage = h('div', { class: 'sc-stage' });
    const label = h('div', { class: 'sc-dev-label' }, `${slug} …`);
    const wide = bySlug.get(slug)?.kind === 'showcase' ? ' sc-dev-card-showcase' : '';
    grid.append(h('div', { class: `sc-example-card sc-dev-card${wide}`, 'data-slug': slug }, stage, label));
    const el = h('div', { class: 'sc-mount' });
    el.dataset['example'] = `${pkg.slug}/${slug}`;
    stage.append(el);
    const result: CardResult = { slug, status: 'OK', mountMs: 0 };
    labels.set(result, label);
    const started = performance.now();
    await errors.during(slug, async () => {
      try {
        if (bySlug.get(slug)?.audio) throw new Error('audio example: cards never mount it');
        const mount = await loadMount(pkg.slug, slug);
        const cleanup = await mount(el, { preview: true, signal: new AbortController().signal });
        live.add(result, () => errors.duringSync(slug, cleanup));
        result.mountMs = Math.round(performance.now() - started);
        await wait(q.settleMs);
        finishAnimations(el);
        if (looksEmpty(el)) result.status = 'EMPTY';
      } catch (err) {
        result.mountMs = Math.round(performance.now() - started);
        result.status = 'THROW';
        result.error = message(err);
      }
    });
    results.push(result);
    show(result);
  }

  const collect = (): void => {
    for (const r of results) {
      const list = errors.of(r.slug);
      if (list.length > 0) r.errors = [...list];
      const warned = errors.warningsOf(r.slug);
      if (warned.length > 0) r.warnings = [...warned];
      if (q.warnFails && warned.length > 0 && r.status === 'OK') r.status = 'WARN';
      show(r);
    }
  };
  collect();
  api.finished = true;
  const count = (s: Status): number => results.filter((r) => r.status === s).length;
  // With a cap, earlier cards were already cleaned up, so their CLEANUP-THROWs count here.
  const warnedCards = (): number => results.filter((r) => r.warnings).length;
  summary.textContent =
    `${count('OK')} OK, ${q.warnFails ? `${count('WARN')} WARN, ` : ''}${count('EMPTY')} EMPTY, ${count('THROW')} THROW` +
    (q.keep === null ? '' : `, ${count('CLEANUP-THROW')} CLEANUP-THROW`) +
    `; ${warnedCards()} with warnings`;
  api.unmount = async () => {
    live.releaseAll();
    grid.replaceChildren();
    collect();
    summary.textContent = `Unmounted. ${count('CLEANUP-THROW')} CLEANUP-THROW; ${warnedCards()} with warnings`;
    return results;
  };
  return results;
}

const api: CardsApi = {
  done: Promise.resolve([]),
  results: [],
  total: null,
  finished: false,
  pageErrors: errors.page,
  pageWarnings: errors.pageWarnings,
  failed: null,
  unmount: async () => [],
};
window.__cards = api;
api.done = run().catch((err: unknown) => {
  api.failed = message(err);
  app.replaceChildren(h('p', { class: 'sc-example-error' }, message(err)));
  throw err;
});
