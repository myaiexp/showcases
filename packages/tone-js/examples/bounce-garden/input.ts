// Bounce Garden pointer input (world units: x 0..1, y 0..height, one scale): drag to draw a ledge, tap one to remove it, one finger at a time
import { MAX_LEDGE, MIN_LEDGE, type Ledge, type Sim } from './sim.ts';
import type { Draft } from './view.ts';

export interface DrawHandlers {
  sim: Sim;
  /** The note label for a draft of this length, on the current scale. */
  label(len: number): string;
  onDraft(d: Draft | null): void;
  onGesture(): void;
  onAdd(l: Ledge): void;
  onRemove(id: number): void;
}

const TAP_PX = 10;
const REACH_PX = 20;

export function attachDraw(el: HTMLElement, o: DrawHandlers, signal: AbortSignal): void {
  let pid = -1;
  let sx = 0;
  let sy = 0;
  let ex = 0;
  let ey = 0;
  let box = el.getBoundingClientRect();
  const pos = (e: PointerEvent): [number, number] => [
    Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)),
    Math.min(o.sim.height, Math.max(0, (e.clientY - box.top) / box.width)),
  ];
  const draft = (): void => {
    let dx = ex - sx;
    let dy = ey - sy;
    const len = Math.hypot(dx, dy);
    if (len > MAX_LEDGE) {
      dx *= MAX_LEDGE / len;
      dy *= MAX_LEDGE / len;
    }
    const l = Math.min(len, MAX_LEDGE);
    o.onDraft(l < MIN_LEDGE ? null : { x1: sx, y1: sy, x2: sx + dx, y2: sy + dy, label: o.label(l) });
  };

  el.addEventListener('pointerdown', (e) => {
    o.onGesture();
    if (pid !== -1 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pid = e.pointerId;
    box = el.getBoundingClientRect();
    el.setPointerCapture(pid);
    [sx, sy] = pos(e);
    ex = sx;
    ey = sy;
  }, { signal });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    [ex, ey] = pos(e);
    draft();
  }, { signal });
  const finish = (e: PointerEvent, commit: boolean): void => {
    if (e.pointerId !== pid) return;
    pid = -1;
    o.onDraft(null);
    if (!commit) return;
    const px = Math.hypot(ex - sx, ey - sy) * box.width;
    if (px < TAP_PX) {
      const hit = o.sim.nearestLedge(sx, sy, REACH_PX / box.width);
      if (hit) o.onRemove(hit.id);
      return;
    }
    let dx = ex - sx;
    let dy = ey - sy;
    const len = Math.hypot(dx, dy);
    if (len > MAX_LEDGE) {
      dx *= MAX_LEDGE / len;
      dy *= MAX_LEDGE / len;
    }
    const l = o.sim.addLedge(sx, sy, sx + dx, sy + dy);
    if (l) o.onAdd(l);
  };
  el.addEventListener('pointerup', (e) => finish(e, true), { signal });
  el.addEventListener('pointercancel', (e) => finish(e, false), { signal });
}
