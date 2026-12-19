// Calendar maths: minutes and pixels, snapping, columns, overlap lanes, agenda
export const DAY_MIN = 1440;
export const SNAP = 15;
export const MIN_DUR = 15;
export const NEW_DUR = 30;
/** Seconds a press must hold on an empty slot before an event appears. */
export const HOLD = 0.4;
/** Events a reader may create; one more removes the oldest created one. */
export const CAP = 16;
/** Slot-key pool: base events plus created ones always fit. */
export const POOL = 48;

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const LONG_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
/** The invented week: Monday 14 December 2026 to Sunday 20. */
export const WEEK_FIRST = 14;
export const dateOf = (day: number): number => WEEK_FIRST + day;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** `min` rounded to the nearest 15 minutes. */
export const snap = (min: number, step = SNAP): number => Math.round(min / step) * step;
export const yOf = (min: number, pxPerMin: number): number => min * pxPerMin;
export const minutesAt = (y: number, pxPerMin: number): number => y / pxPerMin;

/** A start that keeps the whole event inside the day. */
export const clampStart = (start: number, dur: number): number => clamp(start, 0, DAY_MIN - dur);
/** A duration of at least 15 minutes that ends by midnight. */
export const clampDur = (start: number, dur: number): number => clamp(dur, MIN_DUR, DAY_MIN - start);

/** The duration a bottom handle released at `heightPx` snaps to. */
export const snapDur = (heightPx: number, pxPerMin: number, start: number): number => clampDur(start, snap(minutesAt(heightPx, pxPerMin)));

export interface Span {
  left: number;
  right: number;
}

/** The index of the column holding `x`, or the nearest one when `x` is in a gap or outside. */
export function columnAt(x: number, spans: readonly Span[]): number {
  let best = 0;
  let bestGap = Infinity;
  spans.forEach((s, i) => {
    const gap = x < s.left ? s.left - x : x > s.right ? x - s.right : 0;
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
}

/** Where a card dropped with its top edge at `top` and its centre at `centerX` lands: a column index and a snapped start. */
export function dropSlot(o: { top: number; centerX: number; gridTop: number; spans: readonly Span[]; pxPerMin: number; dur: number }): { column: number; start: number } {
  return {
    column: columnAt(o.centerX, o.spans),
    start: clampStart(snap(minutesAt(o.top - o.gridTop, o.pxPerMin)), o.dur),
  };
}

export interface Block {
  id: number;
  start: number;
  dur: number;
}
export interface Lane {
  lane: number;
  lanes: number;
}

/** Side-by-side lanes: events that overlap (even through a chain) share a cluster, each cluster splits its width by its lane count. */
export function layoutLanes(blocks: readonly Block[]): Map<number, Lane> {
  const sorted = [...blocks].sort((a, b) => a.start - b.start || b.dur - a.dur || a.id - b.id);
  const out = new Map<number, Lane>();
  let cluster: { id: number; lane: number }[] = [];
  let ends: number[] = [];
  let clusterEnd = -1;
  const flush = (): void => {
    for (const c of cluster) out.set(c.id, { lane: c.lane, lanes: ends.length });
    cluster = [];
    ends = [];
  };
  for (const b of sorted) {
    if (b.start >= clusterEnd) {
      flush();
      clusterEnd = -1;
    }
    let lane = ends.findIndex((end) => end <= b.start);
    if (lane < 0) lane = ends.length;
    ends[lane] = b.start + b.dur;
    cluster.push({ id: b.id, lane });
    clusterEnd = Math.max(clusterEnd, b.start + b.dur);
  }
  flush();
  return out;
}

export interface Dated {
  id: number;
  day: number;
  start: number;
}
/** Events grouped by day, in day then time order; days without events are left out. */
export function groupByDay<T extends Dated>(events: Iterable<T>): { day: number; items: T[] }[] {
  const days = new Map<number, T[]>();
  for (const e of [...events].sort((a, b) => a.day - b.day || a.start - b.start || a.id - b.id)) {
    const list = days.get(e.day) ?? [];
    list.push(e);
    days.set(e.day, list);
  }
  return [...days].map(([day, items]) => ({ day, items }));
}

/** First free half hour from 9:00 on `day`, for the + button. */
export function freeStart(day: number, events: Iterable<Dated & { dur: number }>): number {
  const mine = [...events].filter((e) => e.day === day);
  for (let s = 9 * 60; s + NEW_DUR <= 20 * 60; s += NEW_DUR) {
    if (!mine.some((e) => e.start < s + NEW_DUR && e.start + e.dur > s)) return s;
  }
  return 9 * 60;
}

/** Where a fling would end: the offset plus the distance its velocity covers in `seconds`. */
export const project = (offset: number, velocity: number, seconds = 0.18): number => offset + velocity * seconds;

/** A swipe on the day strip: -1 for the previous day (dragged right), +1 for the next, 0 when too short. */
export function swipeStep(offset: number, velocity: number, width: number): -1 | 0 | 1 {
  const end = project(offset, velocity);
  const need = Math.min(56, width * 0.16);
  return end > need ? -1 : end < -need ? 1 : 0;
}

export const pad = (n: number): string => String(n).padStart(2, '0');
/** 9:30, 14:05 */
export const fmtTime = (min: number): string => `${Math.floor(min / 60) % 24}:${pad(min % 60)}`;
export const fmtRange = (start: number, dur: number): string => `${fmtTime(start)} \u2013 ${fmtTime(start + dur)}`;
export const fmtHour = (h: number): string => (h === 0 ? '' : h === 12 ? '12 pm' : h < 12 ? `${h} am` : `${h - 12} pm`);
export const fmtDur = (dur: number): string => (dur < 60 ? `${dur} min` : dur % 60 ? `${Math.floor(dur / 60)} h ${dur % 60}` : `${dur / 60} h`);
export const weekTitle = (): string => `${WEEK_FIRST} \u2013 ${dateOf(6)} December 2026`;
export const dayTitle = (day: number): string => `${LONG_DAYS[day]} ${dateOf(day)} December`;

export interface Cell {
  n: number;
  /** Index into the invented week, or -1. */
  day: number;
  other: boolean;
}
/** December 2026 as six Monday-first rows; it starts on a Tuesday. */
export function monthCells(): Cell[] {
  const lead = 1;
  return Array.from({ length: 42 }, (_, i) => {
    const n = i - lead + 1;
    if (n < 1) return { n: 30 + n, day: -1, other: true };
    if (n > 31) return { n: n - 31, day: -1, other: true };
    const day = n - WEEK_FIRST;
    return { n, day: day >= 0 && day < 7 ? day : -1, other: false };
  });
}

/** The simulated clock: it runs from `from` to the end of the day, then starts again at 6:00. */
export const tickClock = (min: number, by = 1): number => (min + by >= DAY_MIN - 1 ? 6 * 60 : min + by);

/** Hands a freed slot back: slots come from 0..size-1 so slot keys stay bounded. */
export class SlotPool {
  private free: number[];
  readonly size: number;
  constructor(size: number) {
    this.size = size;
    this.free = Array.from({ length: size }, (_, i) => size - 1 - i);
  }
  take(): number {
    return this.free.pop() ?? 0;
  }
  give(n: number): void {
    if (!this.free.includes(n)) this.free.push(n);
    this.free.sort((a, b) => b - a);
  }
}
