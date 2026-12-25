// Watching a cards page: finished cards are kept however the page ends
import { expect, it } from 'vitest';
import { watchCards, type CardsPage } from './cards-watch.ts';

const card = (slug: string) => ({ slug, status: 'OK', mountMs: 1 });
const state = (over: object) => ({ total: 2, finished: false, failed: null, results: [], pageErrors: [], pageWarnings: [], ...over });
const never = new Promise<never>(() => {});

/** A page answering each poll with the next of `answers`, then repeating the last; a function is called. */
function pageOf(answers: unknown[], unmounted: () => Promise<unknown> = async () => state({ finished: true })) {
  let i = 0;
  let gone: string | null = null;
  const page: CardsPage = {
    evaluate: (async (expr: string) => {
      if (expr.includes('unmount')) return unmounted();
      const a = answers[Math.min(i++, answers.length - 1)];
      return typeof a === 'function' ? a() : a;
    }) as CardsPage['evaluate'],
    gone: () => gone,
  };
  return { page, kill: (why: string) => void (gone = why) };
}
const options = { cardTimeoutMs: 80, loadTimeoutMs: 80, pollMs: 1 };

it('returns the results as they are after unmounting', async () => {
  const thrown = { ...card('a'), status: 'CLEANUP-THROW' };
  const { page } = pageOf([null, state({}), state({ finished: true, results: [card('a')] })], async () => state({ results: [thrown], pageErrors: ['late'] }));
  expect(await watchCards(page, options)).toEqual({ done: true, results: [thrown], pageErrors: ['late'], pageWarnings: [] });
});

it('reports progress once per finished card', async () => {
  const seen: string[] = [];
  const one = state({ results: [card('a')] });
  const { page } = pageOf([state({}), one, one, state({ finished: true, results: [card('a'), card('b')] })]);
  await watchCards(page, { ...options, onProgress: (n, total) => seen.push(`${n}/${total}`) });
  expect(seen).toEqual(['0/2', '1/2', '2/2']);
});

it('keeps the finished cards when a later one hangs the page', async () => {
  const { page } = pageOf([state({ results: [card('a')] }), () => never]);
  expect(await watchCards(page, options)).toMatchObject({ done: false, results: [card('a')], failure: expect.stringMatching(/no card finished in/) });
});

it('keeps the finished cards when the page crashes', async () => {
  const { page, kill } = pageOf([
    state({ results: [card('a')] }),
    () => {
      kill('the page crashed');
      throw new Error('the page crashed');
    },
  ]);
  expect(await watchCards(page, options)).toMatchObject({ done: false, results: [card('a')], failure: 'the page crashed' });
});

it('keeps the finished cards when a cleanup hangs', async () => {
  const { page } = pageOf([state({ finished: true, results: [card('a')] })], () => never);
  expect(await watchCards(page, options)).toMatchObject({ done: false, results: [card('a')], failure: expect.stringMatching(/unmount/) });
});

it('keeps watching past an evaluation lost to a navigation', async () => {
  const { page } = pageOf([
    () => {
      throw new Error('Execution context was destroyed.');
    },
    state({ finished: true }),
  ]);
  expect(await watchCards(page, options)).toMatchObject({ done: true });
});

it('passes on the page’s own failure, and a page that never loads', async () => {
  expect(await watchCards(pageOf([state({ failed: 'No package "x"' })]).page, options)).toMatchObject({ done: false, failure: 'No package "x"' });
  expect(await watchCards(pageOf([null]).page, options)).toMatchObject({ done: false, failure: expect.stringMatching(/never loaded/) });
});

it('gives each card its own time, not the page', async () => {
  let n = 0;
  const { page } = pageOf([() => state(++n < 60 ? { results: Array.from({ length: n }, (_, i) => card(String(i))) } : { finished: true })]);
  expect(await watchCards(page, { ...options, pollMs: 4 })).toMatchObject({ done: true });
});
