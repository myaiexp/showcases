// @vitest-environment happy-dom
// The week calendar's pure logic: snapping, columns, drop slots, overlap lanes, agenda grouping, the model's cap
import { describe, expect, it } from 'vitest';
import { scopeMotion } from 'motion';
import { createLive } from '../packages/motion/shared/live.ts';
import { buildChrome } from '../packages/motion/examples/calendar-week/chrome.ts';
import type { Ctx } from '../packages/motion/examples/calendar-week/ctx.ts';
import { buildGrid } from '../packages/motion/examples/calendar-week/grid.ts';
import { createCalendar } from '../packages/motion/examples/calendar-week/views.ts';
import { baseEvents } from '../packages/motion/examples/calendar-week/data.ts';
import {
  CAP,
  DAY_MIN,
  POOL,
  SlotPool,
  clampDur,
  clampStart,
  columnAt,
  dropSlot,
  fmtRange,
  fmtTime,
  freeStart,
  groupByDay,
  layoutLanes,
  monthCells,
  snap,
  snapDur,
  swipeStep,
  tickClock,
} from '../packages/motion/examples/calendar-week/logic.ts';
import { Model } from '../packages/motion/examples/calendar-week/model.ts';

describe('snapping and clamping', () => {
  it('rounds to the nearest 15 minutes', () => {
    expect(snap(0)).toBe(0);
    expect(snap(7)).toBe(0);
    expect(snap(8)).toBe(15);
    expect(snap(547)).toBe(540);
    expect(snap(553)).toBe(555);
  });
  it('keeps an event inside the day', () => {
    expect(clampStart(-30, 60)).toBe(0);
    expect(clampStart(DAY_MIN, 30)).toBe(DAY_MIN - 30);
    expect(clampDur(23 * 60, 180)).toBe(60);
    expect(clampDur(600, 3)).toBe(15);
  });
  it('snaps a released handle to a quarter hour of at least 15 minutes', () => {
    expect(snapDur(0.9 * 47, 0.9, 600)).toBe(45);
    expect(snapDur(1, 0.9, 600)).toBe(15);
    expect(snapDur(10000, 0.9, 23 * 60)).toBe(60);
  });
});

describe('columns and drops', () => {
  const spans = [0, 100, 200].map((left) => ({ left, right: left + 95 }));
  it('picks the column under x, or the nearest across a gap or outside', () => {
    expect(columnAt(50, spans)).toBe(0);
    expect(columnAt(97, spans)).toBe(0);
    expect(columnAt(99, spans)).toBe(1);
    expect(columnAt(-40, spans)).toBe(0);
    expect(columnAt(900, spans)).toBe(2);
  });
  it('turns a card position into a column and a snapped start', () => {
    const slot = dropSlot({ top: 500 + 0.9 * (9 * 60 + 4), centerX: 150, gridTop: 500, spans, pxPerMin: 0.9, dur: 60 });
    expect(slot).toEqual({ column: 1, start: 9 * 60 });
    const low = dropSlot({ top: 500 + 0.9 * 1500, centerX: 10, gridTop: 500, spans, pxPerMin: 0.9, dur: 60 });
    expect(low).toEqual({ column: 0, start: DAY_MIN - 60 });
  });
});

describe('overlap lanes', () => {
  it('leaves separate events full width', () => {
    const l = layoutLanes([
      { id: 1, start: 60, dur: 60 },
      { id: 2, start: 120, dur: 30 },
    ]);
    expect(l.get(1)).toEqual({ lane: 0, lanes: 1 });
    expect(l.get(2)).toEqual({ lane: 0, lanes: 1 });
  });
  it('puts overlapping events side by side', () => {
    const l = layoutLanes([
      { id: 1, start: 600, dur: 60 },
      { id: 2, start: 630, dur: 60 },
    ]);
    expect(l.get(1)).toEqual({ lane: 0, lanes: 2 });
    expect(l.get(2)).toEqual({ lane: 1, lanes: 2 });
  });
  it('reuses a freed lane inside a cluster and shares the lane count', () => {
    const l = layoutLanes([
      { id: 1, start: 720, dur: 90 },
      { id: 2, start: 750, dur: 30 },
      { id: 3, start: 780, dur: 30 },
      { id: 4, start: 900, dur: 30 },
    ]);
    expect(l.get(1)).toEqual({ lane: 0, lanes: 2 });
    expect(l.get(2)).toEqual({ lane: 1, lanes: 2 });
    expect(l.get(3)).toEqual({ lane: 1, lanes: 2 });
    expect(l.get(4)).toEqual({ lane: 0, lanes: 1 });
  });
  it('is stable for the invented week: every event gets a lane', () => {
    const week = baseEvents().filter((e) => e.day === 2);
    const l = layoutLanes(week);
    expect(l.size).toBe(week.length);
    expect(l.get(week.find((e) => e.title === 'Interview loop')!.id)!.lanes).toBe(2);
  });
});

describe('agenda and labels', () => {
  it('groups by day in time order, skipping empty days', () => {
    const g = groupByDay([
      { id: 3, day: 2, start: 600 },
      { id: 1, day: 0, start: 900 },
      { id: 2, day: 0, start: 60 },
    ]);
    expect(g.map((x) => [x.day, x.items.map((i) => i.id)])).toEqual([
      [0, [2, 1]],
      [2, [3]],
    ]);
  });
  it('formats times and ranges', () => {
    expect(fmtTime(9 * 60 + 5)).toBe('9:05');
    expect(fmtRange(9 * 60 + 30, 30)).toBe('9:30 \u2013 10:00');
  });
  it('finds the first free half hour from 9:00', () => {
    const evs = [
      { id: 1, day: 1, start: 9 * 60, dur: 60 },
      { id: 2, day: 1, start: 10 * 60, dur: 15 },
    ];
    expect(freeStart(1, evs)).toBe(10 * 60 + 30);
    expect(freeStart(0, evs)).toBe(9 * 60);
  });
});

describe('swipes, month and clock', () => {
  it('decides a swipe from the offset projected by velocity', () => {
    expect(swipeStep(10, 0, 300)).toBe(0);
    expect(swipeStep(80, 0, 300)).toBe(-1);
    expect(swipeStep(-80, 0, 300)).toBe(1);
    expect(swipeStep(10, -900, 300)).toBe(1);
    expect(swipeStep(-10, 900, 300)).toBe(-1);
  });
  it('lays December 2026 out Monday first with the invented week marked', () => {
    const cells = monthCells();
    expect(cells).toHaveLength(42);
    expect(cells[0]).toMatchObject({ n: 30, other: true });
    expect(cells[1]).toMatchObject({ n: 1, other: false });
    expect(cells.filter((c) => c.day >= 0).map((c) => c.n)).toEqual([14, 15, 16, 17, 18, 19, 20]);
  });
  it('runs the clock to the end of the day, then starts again at 6:00', () => {
    expect(tickClock(600)).toBe(601);
    expect(tickClock(DAY_MIN - 2)).toBe(360);
  });
});

describe('slot pool and model', () => {
  it('hands out the lowest free slot and takes freed ones back', () => {
    const p = new SlotPool(3);
    expect([p.take(), p.take(), p.take()]).toEqual([0, 1, 2]);
    p.give(1);
    expect(p.take()).toBe(1);
  });
  it('keeps at most CAP made events: the oldest goes first, slot keys stay bounded', () => {
    const m = new Model();
    const base = m.events.size;
    const first = m.add(0, 540).ev;
    let evicted;
    for (let i = 1; i <= CAP; i++) evicted = m.add(i % 7, 600).evicted;
    expect(evicted?.id).toBe(first.id);
    expect(m.events.size).toBe(base + CAP);
    const keys = new Set([...m.events.keys()].map((id) => m.key(id)));
    expect(keys.size).toBe(m.events.size);
  });
  it('counts events per calendar', () => {
    const m = new Model();
    const before = m.count('work');
    const made = m.add(0, 600).ev;
    m.remove(made.id);
    expect(m.count('work')).toBe(before);
  });
});

describe('the calendar over many view switches', () => {
  it('keeps animations bounded, the events matching the model, and releases everything on unmount', async () => {
    // happy-dom's element animations reject `finished` when cancelled; without them Motion runs its JS animations.
    const proto = Element.prototype as { animate?: unknown };
    const waapi = proto.animate;
    proto.animate = undefined;
    const root = document.createElement('div');
    root.className = 'cw';
    root.tabIndex = 0;
    root.dataset.size = 'wide';
    root.innerHTML = `<div class="cw-title"><h2></h2><small></small></div>
      <div class="cw-seg"><button data-v="day"></button><button data-v="week"></button><button data-v="agenda"></button></div>
      <div class="cw-chips"></div><div class="cw-mini-grid"></div><ul class="cw-legend"></ul><div class="cw-scroll"></div>`;
    document.body.append(root);
    const live = createLive();
    const ctx: Ctx = { live, scope: scopeMotion(root), root, preview: false, signal: new AbortController().signal };
    const model = new Model();
    const grid = buildGrid(live, root.querySelector<HTMLElement>('.cw-scroll')!, 0.9);
    const chrome = buildChrome(ctx, model, { setView: () => undefined, setDay: () => undefined, stepDay: () => undefined, add: () => undefined });
    const cal = createCalendar({ ctx, grid, model, chrome, ppm: 0.9, view: 'week', day: 2 });
    const evs = (): number => root.querySelectorAll('.cw-ev').length;
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 5));
    await settle();
    expect(evs()).toBe(model.events.size);
    let peak = 0;
    for (let i = 0; i < 8; i++) {
      for (const v of ['day', 'agenda', 'week'] as const) {
        cal.setView(v, 2);
        await settle();
        peak = Math.max(peak, live.size);
        expect(evs()).toBe(v === 'day' ? model.onDay(2).length : model.events.size);
      }
    }
    expect(peak).toBeLessThan(POOL + 8);
    await new Promise((r) => setTimeout(r, 700));
    expect(live.size).toBeLessThan(POOL + 8);
    // A lifted event (a drag in flight) is found and released by kill().
    root.querySelector('.cw-ev')!.removeAttribute('data-layout');
    root.querySelector('.cw-ev')!.setAttribute('data-layout-lifted', '');
    live.kill();
    await settle();
    expect(root.querySelectorAll('[data-layout-lifted]')).toHaveLength(0);
    expect(live.size).toBe(0);
    root.remove();
    proto.animate = waapi;
  }, 30_000); // 24 view rebuilds in happy-dom: seconds under a loaded box
  it('keeps the made-event cap and the base events inside the slot pool', () => {
    expect(new Model().events.size + CAP).toBeLessThanOrEqual(POOL);
  });
});
