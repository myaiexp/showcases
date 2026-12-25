// @vitest-environment happy-dom
// PreviewHost: settle delay, one mount at a time, the live cap, mount timeout, delayed unmount, benching, hidden tabs, scoped clear

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cleanup, Mount } from '../types.ts';
import { PreviewHost } from './host.ts';

/** Stand-in for the browser's observer: tests say which stages are in view. */
class FakeObserver {
  static current: FakeObserver | undefined;
  readonly observed = new Set<Element>();
  readonly callback: (entries: IntersectionObserverEntry[]) => void;
  constructor(callback: (entries: IntersectionObserverEntry[]) => void) {
    this.callback = callback;
    FakeObserver.current = this;
  }
  observe(el: Element): void {
    this.observed.add(el);
  }
  unobserve(el: Element): void {
    this.observed.delete(el);
  }
  disconnect(): void {
    this.observed.clear();
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

/** rAF callbacks queued until the test draws a frame. */
const rafs = new Map<number, FrameRequestCallback>();
let nextRaf = 1;

function view(stage: HTMLElement, inView: boolean): void {
  FakeObserver.current!.callback([{ target: stage, isIntersecting: inView } as unknown as IntersectionObserverEntry]);
}

/** Advances the clock by `ms`, running timers and settling promises on the way. */
async function wait(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms);
}

/** Draws `n` frames `gap` ms apart. */
async function frames(n: number, gap = 16): Promise<void> {
  for (let i = 0; i < n; i++) {
    await wait(gap);
    const due = [...rafs.values()];
    rafs.clear();
    for (const cb of due) cb(performance.now());
  }
}

/** A card whose mount resolves at once, counting mounts and cleanups. */
function card(): { stage: HTMLElement; load: () => Promise<Mount>; mounts: number; cleanups: number } {
  const c = {
    stage: document.createElement('div'),
    mounts: 0,
    cleanups: 0,
    load: (): Promise<Mount> =>
      Promise.resolve(() => {
        c.mounts++;
        return () => void c.cleanups++;
      }),
  };
  return c;
}

const live = (...stages: HTMLElement[]): number => stages.filter((s) => s.querySelector('.sc-mount')).length;

let host: PreviewHost;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    rafs.set(nextRaf, cb);
    return nextRaf++;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => rafs.delete(id));
  vi.spyOn(console, 'info').mockImplementation(() => {});
  host = new PreviewHost();
});

afterEach(() => {
  host.dispose();
  rafs.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('PreviewHost', () => {
  it('mounts a card only once it has been in view for the settle time', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    view(a.stage, true);
    await wait(100);
    expect(a.mounts).toBe(0);

    await wait(60);
    expect(a.mounts).toBe(1);
    expect(a.stage.classList.contains('sc-is-live')).toBe(true);
  });

  it('never mounts a card scrolled past before the settle time', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    view(a.stage, true);
    await wait(100);
    view(a.stage, false);
    await wait(1000);
    expect(a.mounts).toBe(0);
  });

  it('mounts one card at a time: the next waits until the last has drawn frames', async () => {
    const a = card();
    const b = card();
    host.observe(a.stage, 'p/a', a.load);
    host.observe(b.stage, 'p/b', b.load);
    view(a.stage, true);
    view(b.stage, true);
    await wait(200);
    expect(a.mounts + b.mounts).toBe(1);

    // The mount resolved, but no frame has been drawn with it yet.
    await wait(1000);
    expect(a.mounts + b.mounts).toBe(1);

    await frames(3);
    expect([a.mounts, b.mounts]).toEqual([1, 1]);
  });

  /** Observes `n` cards and scrolls them all into view. */
  function inView(n: number): ReturnType<typeof card>[] {
    const cards = Array.from({ length: n }, card);
    cards.forEach((c, i) => host.observe(c.stage, `p/${i}`, c.load));
    for (const c of cards) view(c.stage, true);
    return cards;
  }
  const running = (cards: ReturnType<typeof card>[]): number => live(...cards.map((c) => c.stage));

  it('keeps six cards live; the seventh mounts as soon as one leaves view', async () => {
    const cards = inView(7);
    await frames(100);
    expect(running(cards)).toBe(6);
    const waiting = cards.find((c) => c.mounts === 0)!;
    const leaving = cards.find((c) => c.mounts === 1)!;

    // Its 800 ms grace period has barely begun, but a visible card wants the place.
    view(leaving.stage, false);
    await frames(3);
    expect([leaving.cleanups, waiting.mounts]).toEqual([1, 1]);
    expect(running(cards)).toBe(6);

    // Past the grace period: cleaned up once, and no other card was stopped.
    await frames(100);
    expect(cards.map((c) => c.cleanups)).toEqual(cards.map((c) => (c === leaving ? 1 : 0)));
    expect(running(cards)).toBe(6);
  });

  it('stops a visible card when the page turns slow and the cap drops below six', async () => {
    const cards = inView(6);
    await frames(300); // the last mount is past blame, so the slowdown is nobody's doing
    expect(running(cards)).toBe(6);

    await frames(25, 60); // ~17 fps for 1.5 s: one lowering
    expect(running(cards)).toBe(5);
    expect(cards.filter((c) => c.stage.dataset['preview'] === 'benched')).toEqual([]);
  });

  it('stops waiting on a mount that never resolves after the mount timeout', async () => {
    const stuck = { stage: document.createElement('div'), load: () => Promise.resolve<Mount>(() => new Promise<Cleanup>(() => {})) };
    const b = card();
    host.observe(stuck.stage, 'p/stuck', stuck.load);
    view(stuck.stage, true);
    await wait(200);
    expect(live(stuck.stage)).toBe(1);

    host.observe(b.stage, 'p/b', b.load);
    view(b.stage, true);
    // The stuck mount started at 150 ms, so the timeout frees the queue at 4150 ms.
    await wait(3900);
    expect(b.mounts).toBe(0);

    await wait(200);
    expect(b.mounts).toBe(1);
  });

  it('unmounts a card that leaves view after the grace period, unless it comes back', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    view(a.stage, true);
    await wait(200);
    await frames(3);

    view(a.stage, false);
    await wait(500);
    view(a.stage, true);
    await wait(1000);
    expect(a.cleanups).toBe(0);

    view(a.stage, false);
    await wait(700);
    expect(a.cleanups).toBe(0);
    await wait(150);
    expect(a.cleanups).toBe(1);
    expect(live(a.stage)).toBe(0);
    expect(a.stage.classList.contains('sc-is-live')).toBe(false);
  });

  it('benches a card that turned a healthy page slow, and never mounts it again', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    await frames(70); // ~1.1 s of 60 fps: the governor has judged the page healthy
    view(a.stage, true);
    await frames(20);
    expect(a.mounts).toBe(1);

    await frames(25, 60); // ~17 fps for 1.5 s
    expect(a.stage.dataset['preview']).toBe('benched');
    expect(a.cleanups).toBe(1);

    view(a.stage, false);
    view(a.stage, true);
    await frames(70);
    expect(a.mounts).toBe(1);
  });

  it('does not read the frame gap of a hidden tab as a hang, so no card is benched for it', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    await frames(70); // the governor has judged the page healthy, so a hang would be blamed
    view(a.stage, true);
    await frames(20);
    expect(a.mounts).toBe(1);

    document.dispatchEvent(new Event('visibilitychange'));
    await wait(30_000); // hidden: the browser draws no frames
    document.dispatchEvent(new Event('visibilitychange'));
    await frames(70);
    expect(a.stage.dataset['preview']).toBeUndefined();
    expect(a.cleanups).toBe(0);
  });

  it('blames no card when the page was already slow before it mounted', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    await frames(25, 60);
    view(a.stage, true);
    await frames(30, 60);
    expect(a.mounts).toBe(1);
    expect(a.stage.dataset['preview']).toBeUndefined();
    expect(a.cleanups).toBe(0);
  });

  it('clear() stops every card and forgets them; dispose() stops the frame probe', async () => {
    const a = card();
    host.observe(a.stage, 'p/a', a.load);
    view(a.stage, true);
    await wait(200);
    expect(a.mounts).toBe(1);

    host.clear();
    expect(a.cleanups).toBe(1);
    expect(FakeObserver.current!.observed.size).toBe(0);
    view(a.stage, true);
    await wait(1000);
    expect(a.mounts).toBe(1);

    // Pending one-shot frame callbacks drain; the frame probe no longer queues itself.
    host.dispose();
    await frames(3);
    expect(rafs.size).toBe(0);
  });

  it('clear(within) forgets only the cards inside it; the others keep playing', async () => {
    const grid = document.createElement('div');
    const showcase = card();
    const reference = card();
    grid.append(reference.stage);
    host.observe(showcase.stage, 'p/showcase', showcase.load);
    host.observe(reference.stage, 'p/reference', reference.load);
    view(showcase.stage, true);
    view(reference.stage, true);
    await wait(200);
    await frames(3);
    expect([showcase.mounts, reference.mounts]).toEqual([1, 1]);

    host.clear(grid);
    expect([showcase.cleanups, reference.cleanups]).toEqual([0, 1]);
    expect([...FakeObserver.current!.observed]).toEqual([showcase.stage]);
    expect(live(showcase.stage)).toBe(1);
  });
});
