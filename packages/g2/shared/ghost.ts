// Scripted pointer for cards: PointerEvents on the chart canvas, shown as a dot
import type { Stage } from './stage.ts';

/**
 * Cards take no pointer input, so interactions that only answer the pointer (hover scale,
 * fisheye, poptip, brushing by hand) are driven by dispatching PointerEvent/WheelEvent on the
 * chart's canvas. G's event system reads clientX/clientY from them exactly as from a mouse.
 * Positions are fractions of the chart box: (0, 0) top-left, (1, 1) bottom-right.
 * Interactions that G2 can trigger itself go through `chart.emit(...)` instead (traps.md).
 */
export interface Ghost {
  move(fx: number, fy: number): void;
  down(fx: number, fy: number): void;
  up(fx: number, fy: number): void;
  click(fx: number, fy: number): void;
  wheel(fx: number, fy: number, deltaY: number): void;
  leave(): void;
  /** Moves through `points` over `ms`, firing pointermove every frame. Resolves when done. */
  glide(points: [number, number][], ms: number, pressed?: boolean): Promise<void>;
}

export function ghost(stage: Stage): Ghost {
  const dot = document.createElement('div');
  dot.className = 'g2-ghost';
  stage.container.append(dot);
  let last: [number, number] = [0.5, 0.5];

  const canvas = (): HTMLCanvasElement | null => stage.container.querySelector('canvas');
  const at = (fx: number, fy: number) => {
    const r = stage.container.getBoundingClientRect();
    dot.style.left = `${fx * 100}%`;
    dot.style.top = `${fy * 100}%`;
    // The rebuild loop empties the container, so the dot is put back when it has gone.
    if (!dot.isConnected) stage.container.append(dot);
    last = [fx, fy];
    return { clientX: r.left + fx * r.width, clientY: r.top + fy * r.height };
  };
  const fire = (type: string, fx: number, fy: number, extra: PointerEventInit = {}) => {
    const target = canvas();
    if (!stage.alive || !target) return;
    const init = { ...at(fx, fy), bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'mouse', ...extra };
    target.dispatchEvent(new PointerEvent(type, init));
  };

  const g: Ghost = {
    move: (fx, fy) => fire('pointermove', fx, fy),
    down(fx, fy) {
      dot.dataset.down = '';
      fire('pointerdown', fx, fy, { buttons: 1, button: 0 });
    },
    up(fx, fy) {
      delete dot.dataset.down;
      fire('pointerup', fx, fy, { button: 0 });
    },
    click(fx, fy) {
      g.down(fx, fy);
      g.up(fx, fy);
      fire('click', fx, fy);
    },
    wheel(fx, fy, deltaY) {
      const target = canvas();
      if (!stage.alive || !target) return;
      target.dispatchEvent(new WheelEvent('wheel', { ...at(fx, fy), deltaY, bubbles: true, cancelable: true }));
    },
    leave() {
      dot.style.left = '-20px';
      fire('pointerleave', last[0], last[1]);
      fire('pointerout', last[0], last[1]);
    },
    glide(points, ms, pressed = false) {
      const from = last;
      const path = [from, ...points];
      const start = performance.now();
      return new Promise((resolve) => {
        const step = (now: number) => {
          if (!stage.alive) return resolve();
          const t = Math.min(1, (now - start) / ms) * (path.length - 1);
          const i = Math.min(path.length - 2, Math.floor(t));
          const a = path[i] ?? from;
          const b = path[i + 1] ?? a;
          const k = t - i;
          const extra = pressed ? { buttons: 1 } : {};
          fire('pointermove', a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, extra);
          if (t >= path.length - 1) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
  };
  stage.onCleanup(() => dot.remove());
  return g;
}
