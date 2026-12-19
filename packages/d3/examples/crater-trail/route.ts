// Route model: waypoints, sampled profile, walker cursor, brushed stretch
import {
  formatHours,
  naismith,
  profileOf,
  sampleRoute,
  statsOf,
  type HeightGrid,
  type ProfilePoint,
  type Pt,
  type RouteStats,
} from './terrain.ts';

export const MAX_WAYPOINTS = 24;
/** Samples are this many grid units (about 3 m) apart. */
export const STEP = 0.3;

export interface Derived {
  samples: Pt[];
  profile: ProfilePoint[];
  stats: RouteStats | null;
  /** Naismith walking time in hours, null without a route. */
  hours: number | null;
  /** "h:mm", or an en dash without a route. */
  time: string;
}

/** What changed: the waypoints or the probe (cursor and brushed stretch). */
export type Change = 'route' | 'probe';

export interface Route {
  readonly points: readonly Pt[];
  /** The preset the waypoints came from, until the next edit. */
  readonly tag: string | null;
  readonly derived: Derived;
  readonly cursor: number | null;
  readonly brush: [number, number] | null;
  set(points: Pt[], tag?: string | null): void;
  add(p: Pt): boolean;
  move(i: number, p: Pt): void;
  remove(i: number): void;
  undo(): void;
  clear(): void;
  setCursor(d: number | null): void;
  setBrush(range: [number, number] | null): void;
  subscribe(fn: (change: Change) => void): () => void;
}

const clampPt = (v: HeightGrid, p: Pt): Pt => ({
  x: Math.max(0, Math.min(v.width - 1, p.x)),
  y: Math.max(0, Math.min(v.height - 1, p.y)),
});

export function createRoute(v: HeightGrid): Route {
  let points: Pt[] = [];
  let tag: string | null = null;
  let cursor: number | null = null;
  let brush: [number, number] | null = null;
  let derived: Derived | null = null;
  const subs = new Set<(change: Change) => void>();
  const emit = (change: Change): void => subs.forEach((fn) => fn(change));

  const compute = (): Derived => {
    if (points.length < 2) return { samples: [], profile: [], stats: null, hours: null, time: '\u2013' };
    const samples = sampleRoute(points, STEP);
    const profile = profileOf(samples, v);
    const stats = statsOf(profile);
    const hours = naismith(stats.distance / 1000, stats.ascent);
    return { samples, profile, stats, hours, time: formatHours(hours) };
  };
  const changed = (next: Pt[], nextTag: string | null): void => {
    points = next;
    tag = nextTag;
    derived = null;
    brush = null;
    const total = route.derived.stats?.distance ?? 0;
    cursor = total > 0 && cursor !== null ? Math.min(cursor, total) : null;
    emit('route');
  };

  const route: Route = {
    get points() {
      return points;
    },
    get tag() {
      return tag;
    },
    get derived() {
      derived ??= compute();
      return derived;
    },
    get cursor() {
      return cursor;
    },
    get brush() {
      return brush;
    },
    set(next, nextTag = null) {
      cursor = null;
      changed(next.slice(0, MAX_WAYPOINTS).map((p) => clampPt(v, p)), nextTag);
    },
    add(p) {
      if (points.length >= MAX_WAYPOINTS) return false;
      changed([...points, clampPt(v, p)], null);
      return true;
    },
    move(i, p) {
      if (!points[i]) return;
      changed(points.map((q, j) => (j === i ? clampPt(v, p) : q)), null);
    },
    remove(i) {
      if (!points[i]) return;
      changed(points.filter((_, j) => j !== i), null);
    },
    undo() {
      if (points.length) changed(points.slice(0, -1), null);
    },
    clear() {
      cursor = null;
      changed([], null);
    },
    setCursor(d) {
      const total = route.derived.stats?.distance ?? 0;
      cursor = d === null || total === 0 ? null : Math.max(0, Math.min(total, d));
      emit('probe');
    },
    setBrush(range) {
      brush = range && range[1] > range[0] ? range : null;
      emit('probe');
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
  return route;
}
