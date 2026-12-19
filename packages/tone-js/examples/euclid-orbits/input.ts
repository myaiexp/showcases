// Euclid Orbits input: tap a ring to pick it, drag around it to rotate, the hub and Space to play
import type { View } from './view.ts';

export interface InputActions {
  /** Starts audio inside the gesture's handler. */
  unlock(): void;
  play(): void;
  select(ring: number): void;
  /** Turns the ring by whole steps (positive is clockwise). */
  rotate(ring: number, steps: number): void;
  /** Angle of one step of the ring, radians. */
  stepAngle(ring: number): number;
  toggleMute(ring: number): void;
  selected(): number;
  count: number;
}

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export function wireInput(root: HTMLElement, canvas: HTMLCanvasElement, view: View, a: InputActions, signal: AbortSignal): void {
  let drag: { ring: number; last: number; acc: number; id: number } | null = null;
  const local = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  canvas.addEventListener(
    'pointerdown',
    (e) => {
      a.unlock();
      const [x, y] = local(e);
      const t = view.hitTest(x, y);
      if (!t) return;
      root.focus({ preventScroll: true });
      if (t.kind === 'hub') return a.play();
      a.select(t.ring);
      drag = { ring: t.ring, last: view.angleOf(x, y), acc: 0, id: e.pointerId };
      canvas.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const [x, y] = local(e);
      const ang = view.angleOf(x, y);
      drag.acc += wrap(ang - drag.last);
      drag.last = ang;
      const step = a.stepAngle(drag.ring);
      const whole = Math.trunc(drag.acc / step);
      if (whole !== 0) {
        drag.acc -= whole * step;
        a.rotate(drag.ring, whole);
      }
    },
    { signal },
  );
  const end = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) drag = null;
  };
  canvas.addEventListener('pointerup', end, { signal });
  canvas.addEventListener('pointercancel', end, { signal });

  root.addEventListener(
    'keydown',
    (e) => {
      const el = e.target as HTMLElement;
      if (el.closest('button, input') || e.ctrlKey || e.metaKey || e.altKey) return;
      const sel = a.selected();
      switch (e.key) {
        case ' ':
          a.unlock();
          a.play();
          break;
        case 'ArrowUp':
        case 'ArrowDown':
          a.select((sel + (e.key === 'ArrowDown' ? 1 : a.count - 1)) % a.count);
          break;
        case 'ArrowLeft':
        case 'ArrowRight':
          a.rotate(sel, e.key === 'ArrowRight' ? 1 : -1);
          break;
        case 'm':
          a.toggleMute(sel);
          break;
        default:
          return;
      }
      e.preventDefault();
    },
    { signal },
  );
}
