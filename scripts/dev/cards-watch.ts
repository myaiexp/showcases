// Waits for a /dev/cards.html page to judge its cards, keeping what it has when the page stops
import type { Page } from './cdp.ts';
import type { PackageRecord } from './cards-diff.ts';

export type CardsPage = Pick<Page, 'evaluate' | 'gone'>;

export interface WatchOptions {
  /** Give the page up when no card finishes for this long. Per card, so a long gallery is not a stuck one. */
  cardTimeoutMs: number;
  /** Give the page up when its script has not started by then: a cold dev server transforms for a while. */
  loadTimeoutMs: number;
  pollMs?: number;
  onProgress?(count: number, total: number | null): void;
}

type Judged = Pick<PackageRecord, 'results' | 'pageErrors' | 'pageWarnings'>;
interface State extends Judged {
  total: number | null;
  finished: boolean;
  failed: string | null;
}

const FIELDS = '({ results, pageErrors, pageWarnings, total, finished, failed }) => ({ results, pageErrors, pageWarnings, total, finished, failed })';
/** Every poll carries the results so far, so a page that hangs or crashes later loses none of them. */
const STATE = `window.__cards ? (${FIELDS})(window.__cards) : null`;
const UNMOUNT = `window.__cards.unmount().then(() => (${FIELDS})(window.__cards))`;

const LATE = Symbol('late');
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** `work`, or LATE when it has not settled in `ms`: a page stuck in a loop never answers. */
async function within<T>(work: Promise<T>, ms: number): Promise<T | typeof LATE> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<typeof LATE>((resolve) => (timer = setTimeout(() => resolve(LATE), Math.max(0, ms))));
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}

const judged = ({ results, pageErrors, pageWarnings }: Judged): Judged => ({ results, pageErrors, pageWarnings: pageWarnings ?? [] });

/** Watches the page already sent to its URL until every card is judged, then unmounts them all. */
export async function watchCards(page: CardsPage, options: WatchOptions): Promise<PackageRecord> {
  const { cardTimeoutMs, loadTimeoutMs, pollMs = 500, onProgress } = options;
  let last: State | null = null;
  let deadline = Date.now() + loadTimeoutMs;
  const stopped = (failure: string): PackageRecord => ({ done: false, ...judged(last ?? { results: [], pageErrors: [] }), failure });

  for (;;) {
    let state: State | null | typeof LATE = null;
    try {
      state = await within(page.evaluate<State | null>(STATE), deadline - Date.now());
    } catch {
      // A navigation or reload took the page's context away: the next poll meets the new one,
      // unless the page itself is gone.
      const gone = page.gone();
      if (gone) return stopped(gone);
    }
    if (state !== null && state !== LATE) {
      if (state.failed) return { ...stopped(state.failed) };
      if (!last || state.results.length !== last.results.length) {
        deadline = Date.now() + cardTimeoutMs;
        onProgress?.(state.results.length, state.total);
      }
      last = state;
      if (state.finished) break;
    }
    if (Date.now() >= deadline) return stopped(last ? `no card finished in ${cardTimeoutMs / 1000}s` : 'cards page never loaded');
    await sleep(pollMs);
  }

  try {
    const final = await within(page.evaluate<State>(UNMOUNT), cardTimeoutMs);
    if (final !== LATE) return { done: true, ...judged(final) };
    return stopped(`the cards did not unmount in ${cardTimeoutMs / 1000}s`);
  } catch (err) {
    return stopped(`could not unmount the cards: ${err instanceof Error ? err.message : String(err)}`);
  }
}
