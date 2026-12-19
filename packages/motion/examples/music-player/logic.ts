// Pure logic: the play session (history, current, queue), drag and release decisions, time maths
export interface Session {
  /** Played tracks, oldest first. */
  history: string[];
  current: string;
  /** Up next, in play order; never holds `current`. */
  queue: string[];
}

export const QUEUE_MIN = 7;
export const HISTORY_MAX = 12;
/** Past this many seconds in, "previous" restarts the track instead of going back. */
export const RESTART_AFTER = 3;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** `m:ss`, rounded down. */
export function fmtTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Tops the queue up to `min` tracks, continuing in library order after the last queued track. */
export function refill(s: Session, library: readonly string[], min = QUEUE_MIN): Session {
  const have = new Set([s.current, ...s.queue]);
  const queue = [...s.queue];
  let i = library.indexOf(queue.at(-1) ?? s.current);
  for (let step = 0; step < library.length && queue.length < min; step++) {
    i = (i + 1) % library.length;
    const id = library[i]!;
    if (!have.has(id)) {
      queue.push(id);
      have.add(id);
    }
  }
  return queue.length === s.queue.length ? s : { ...s, queue };
}

/** Starts the first of `ids` with the rest queued behind it. */
export function playList(ids: readonly string[], library: readonly string[]): Session {
  return refill({ history: [], current: ids[0]!, queue: ids.slice(1) }, library);
}

/** The queue's head becomes the current track. */
export function nextSession(s: Session, library: readonly string[]): Session {
  const [head, ...rest] = s.queue.length ? s.queue : refill(s, library, 1).queue;
  if (head === undefined) return s;
  return refill({ history: [...s.history, s.current].slice(-HISTORY_MAX), current: head, queue: rest }, library);
}

/** The last played track returns and the current one goes back to the front of the queue. */
export function prevSession(s: Session, library: readonly string[]): Session {
  const back = s.history.at(-1);
  if (back === undefined) return s;
  return refill({ history: s.history.slice(0, -1), current: back, queue: [s.current, ...s.queue] }, library, QUEUE_MIN + 1);
}

/** The track a backwards page would land on, if any. */
export const previousOf = (s: Session): string | undefined => s.history.at(-1);

export function removeAt(s: Session, index: number): Session {
  return index < 0 || index >= s.queue.length ? s : { ...s, queue: s.queue.filter((_, i) => i !== index) };
}

export function moveTo(s: Session, from: number, to: number): Session {
  if (from === to || from < 0 || from >= s.queue.length) return s;
  const queue = [...s.queue];
  const [id] = queue.splice(from, 1);
  queue.splice(clamp(to, 0, queue.length), 0, id!);
  return { ...s, queue };
}

/** The queue in a random order (Fisher-Yates with the caller's random source). */
export function shuffled(s: Session, rand: () => number): Session {
  const queue = [...s.queue];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [queue[i], queue[j]] = [queue[j]!, queue[i]!];
  }
  return { ...s, queue };
}

/** Where a row dragged `offsetY` from slot `index` belongs: the slot its centre is over. */
export function slotFromDrag(index: number, offsetY: number, pitch: number, count: number): number {
  return clamp(index + Math.round(offsetY / pitch), 0, Math.max(0, count - 1));
}

/** Seconds of release velocity added to the offset to find where a flick would come to rest. */
const PROJECT = 0.2;

/** -1, 0 or 1: the page a horizontal release lands on, from where its velocity would carry it. */
export function pageFromRelease(offsetX: number, velocityX: number, width: number): -1 | 0 | 1 {
  const projected = offsetX + velocityX * PROJECT;
  return projected < -width * 0.25 ? 1 : projected > width * 0.25 ? -1 : 0;
}

/** Whether a downward release has travelled, or would travel, far enough to close the sheet. */
export function collapseFromRelease(offsetY: number, velocityY: number, height: number): boolean {
  return offsetY + velocityY * PROJECT > height * 0.25;
}

/** Whether a leftward row swipe has travelled, or would travel, far enough to remove the row. */
export function swipeRemoves(offsetX: number, velocityX: number, width: number): boolean {
  return offsetX + velocityX * 0.15 < -width * 0.35;
}

/** The scrubber head's x for `elapsed` of `duration` on a rail with `travel` pixels of room. */
export function headX(elapsed: number, duration: number, travel: number): number {
  return duration > 0 ? clamp(elapsed / duration, 0, 1) * travel : 0;
}

/** The time under head position `x`. */
export function timeAt(x: number, travel: number, duration: number): number {
  return travel > 0 ? clamp(x / travel, 0, 1) * duration : 0;
}

/** The playback clock advanced by `dt` seconds: where it lands, and whether the track ended. */
export function advance(elapsed: number, dt: number, duration: number): { elapsed: number; ended: boolean } {
  const t = elapsed + dt;
  return t >= duration ? { elapsed: duration, ended: true } : { elapsed: t, ended: false };
}
