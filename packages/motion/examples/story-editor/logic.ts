// Pure logic: slide order and segment times, playhead x and time, drag slots
export type Kind = 'title' | 'photo' | 'quote' | 'closing';
export type Transition = 'slide' | 'zoom' | 'fade';

export const TRANSITIONS: readonly Transition[] = ['slide', 'zoom', 'fade'];
/** How long a slide takes to arrive, by transition. */
export const TRANSITION_SECONDS: Record<Transition, number> = { slide: 0.7, zoom: 0.9, fade: 1.1 };
/** How long a slide rests once it has arrived, by kind. */
export const HOLD_SECONDS: Record<Kind, number> = { title: 2.2, photo: 2.6, quote: 3, closing: 2.4 };
/** Slide ids come from this pool, so every per-slide key and element stays bounded. */
export const POOL: readonly string[] = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
export const MAX_SLIDES = POOL.length;
export const MIN_SLIDES = 1;
export const SPEEDS: readonly number[] = [0.5, 1, 2];

/** The parts of a slide that decide when things happen. */
export interface Timed {
  kind: Kind;
  transition: Transition;
}

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Seconds a slide occupies in the story: its arrival plus its rest. */
export const slideSeconds = (s: Timed): number => TRANSITION_SECONDS[s.transition] + HOLD_SECONDS[s.kind];

/** Where each slide starts: the running sum of the slides before it. */
export function slideStarts(slides: readonly Timed[]): number[] {
  let t = 0;
  return slides.map((s) => {
    const at = t;
    t += slideSeconds(s);
    return at;
  });
}

export const totalSeconds = (slides: readonly Timed[]): number => slides.reduce((n, s) => n + slideSeconds(s), 0);

/** The slide the playhead is in: the last one that has started by `t`. */
export function slideAt(starts: readonly number[], t: number): number {
  let at = 0;
  for (let i = 0; i < starts.length; i++) if (starts[i]! <= t + 1e-6) at = i;
  return at;
}

/** A copy of `list` with the item at `from` moved to index `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  if (from < 0 || from >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(clamp(to, 0, next.length), 0, item as T);
  return next;
}

/** The index a thumbnail dragged `offset` px along the strip lands in, rows `pitch` px apart. */
export function slotFromDrag(startIndex: number, offset: number, pitch: number, count: number): number {
  if (pitch <= 0 || count <= 0) return startIndex;
  return clamp(Math.round(startIndex + offset / pitch), 0, count - 1);
}

/** Playhead position in px for time `t`, across a track `span` px long. */
export const timeToX = (t: number, total: number, span: number): number => (total > 0 ? clamp(t / total, 0, 1) * span : 0);

/** The time under playhead position `x`. */
export const xToTime = (x: number, total: number, span: number): number => (span > 0 ? clamp(x / span, 0, 1) * total : 0);

/** The first id of the pool that is not in use, or undefined when the story is full. */
export function freeId(used: Iterable<string>): string | undefined {
  const taken = new Set(used);
  return POOL.find((id) => !taken.has(id));
}

/** Where a new slide goes: right after the selected one, else at the end. */
export function insertIndex(ids: readonly string[], selected: string | undefined): number {
  const at = selected === undefined ? -1 : ids.indexOf(selected);
  return at < 0 ? ids.length : at + 1;
}

/** Which slides moved, and to what start, between two layouts of the same story (ids paired with starts). */
export function shifted(before: ReadonlyMap<string, number>, after: ReadonlyMap<string, number>): [string, number][] {
  const out: [string, number][] = [];
  for (const [id, at] of after) {
    const was = before.get(id);
    if (was !== undefined && Math.abs(was - at) > 1e-6) out.push([id, at]);
  }
  return out;
}

/** `m:ss.t`. */
export function fmtTime(seconds: number): string {
  const s = Math.max(0, seconds);
  const whole = Math.floor(s);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}.${Math.floor((s - whole) * 10)}`;
}

/** The label position a chip plays to: the slide's start plus its arrival, so it stops on the settled slide. */
export const settleLabel = (name: string, transition: Transition): string => `${name}+${TRANSITION_SECONDS[transition]}`;
