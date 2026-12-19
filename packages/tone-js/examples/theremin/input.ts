// Multi-touch input: each pointerId owns one of four pooled voices until it lifts
import { clamp01 } from './pitch.ts';
import { VOICES } from './engine.ts';

export interface Handlers {
  down(voice: number, x: number, y: number): void;
  move(voice: number, x: number, y: number): void;
  up(voice: number): void;
}

/** Wires pointer events on `el`; returns a function that lifts every finger. */
export function attachPointers(el: HTMLElement, signal: AbortSignal, h: Handlers): () => void {
  const owner = new Map<number, number>();
  const free: number[] = Array.from({ length: VOICES }, (_, i) => i);
  const opts = { signal };

  const at = (e: PointerEvent): [number, number] => {
    const r = el.getBoundingClientRect();
    return [clamp01((e.clientX - r.left) / Math.max(1, r.width)), clamp01((e.clientY - r.top) / Math.max(1, r.height))];
  };
  const end = (e: PointerEvent): void => {
    const v = owner.get(e.pointerId);
    if (v === undefined) return;
    owner.delete(e.pointerId);
    free.push(v);
    free.sort((a, b) => a - b);
    h.up(v);
  };

  el.addEventListener('pointerdown', (e) => {
    if (owner.has(e.pointerId) || free.length === 0) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // A pointer that already ended cannot be captured; the voice frees on pointerup below.
    }
    const v = free.shift()!;
    owner.set(e.pointerId, v);
    h.down(v, ...at(e));
  }, opts);
  el.addEventListener('pointermove', (e) => {
    const v = owner.get(e.pointerId);
    if (v !== undefined) h.move(v, ...at(e));
  }, opts);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(type, end, opts);

  return () => {
    for (const v of owner.values()) h.up(v);
    owner.clear();
    free.splice(0, free.length, ...Array.from({ length: VOICES }, (_, i) => i));
  };
}
