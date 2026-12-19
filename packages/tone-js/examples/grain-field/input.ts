// Multi-touch input: each pointerId owns one of two scanners until it lifts
import { FINGERS } from './engine.ts';

export interface Handlers {
  down(finger: number, x: number, y: number): void;
  move(finger: number, x: number, y: number): void;
  up(finger: number): void;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Wires pointer events on `el`; returns a function that lifts every finger. */
export function attachPointers(el: HTMLElement, signal: AbortSignal, h: Handlers): () => void {
  const owner = new Map<number, number>();
  const opts = { signal };

  const at = (e: PointerEvent): [number, number] => {
    const r = el.getBoundingClientRect();
    return [clamp01((e.clientX - r.left) / Math.max(1, r.width)), clamp01((e.clientY - r.top) / Math.max(1, r.height))];
  };
  const end = (e: PointerEvent): void => {
    const f = owner.get(e.pointerId);
    if (f === undefined) return;
    owner.delete(e.pointerId);
    h.up(f);
  };

  el.addEventListener('pointerdown', (e) => {
    if (owner.has(e.pointerId) || owner.size >= FINGERS) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // A pointer that already ended cannot be captured; the finger frees on pointerup below.
    }
    const taken = new Set(owner.values());
    const f = taken.has(0) ? 1 : 0;
    owner.set(e.pointerId, f);
    h.down(f, ...at(e));
  }, opts);
  el.addEventListener('pointermove', (e) => {
    const f = owner.get(e.pointerId);
    if (f !== undefined) h.move(f, ...at(e));
  }, opts);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(type, end, opts);

  return () => {
    for (const f of owner.values()) h.up(f);
    owner.clear();
  };
}
