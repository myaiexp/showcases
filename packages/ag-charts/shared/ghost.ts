// Scripted pointer for cards: mouse and pointer events on a chart's series area
import type { Stage } from './stage.ts';

/**
 * Cards take no pointer input, so a card that shows tooltips or hover highlighting moves this
 * ghost instead. AG Charts listens for mouse and pointer events on its series-area element and
 * reads clientX/clientY, so dispatching them there works exactly like a mouse (checked under the
 * card's CSS scale). Positions are fractions of the series area (the plot inside the axes):
 * (0, 0) top-left, (1, 1) bottom-right, so (0.5, 0.5) is always over the data. Legend items
 * are buttons outside that area: toggle series through the options or the API instead.
 */
export interface Ghost {
  move(fx: number, fy: number): void;
  click(fx: number, fy: number): void;
  leave(): void;
  /** Moves through `points` over `ms`, firing a move every frame. Resolves when done. */
  glide(points: [number, number][], ms: number): Promise<void>;
}

/** `box` defaults to the stage's chart box; pass a pane from `stage.split()` to drive its chart. */
export function ghost(stage: Stage, box: HTMLElement = stage.root): Ghost {
  const dot = document.createElement('div');
  dot.className = 'acs-ghost';
  dot.style.display = 'none';
  box.append(dot);

  const area = (): HTMLElement | null => box.querySelector('.ag-charts-series-area');
  const fire = (types: string[], fx: number, fy: number) => {
    const target = area();
    if (stage.disposed || !target) return;
    const b = box.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const clientX = r.left + fx * r.width;
    const clientY = r.top + fy * r.height;
    dot.style.display = 'block';
    dot.style.left = `${((clientX - b.left) / b.width) * 100}%`;
    dot.style.top = `${((clientY - b.top) / b.height) * 100}%`;
    const init = {
      clientX,
      clientY,
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      isPrimary: true,
      pointerType: 'mouse',
    };
    for (const type of types) {
      target.dispatchEvent(type.startsWith('pointer') ? new PointerEvent(type, init) : new MouseEvent(type, init));
    }
  };

  const g: Ghost = {
    move: (fx, fy) => fire(['pointerover', 'pointerenter', 'mouseover', 'pointermove', 'mousemove'], fx, fy),
    click(fx, fy) {
      dot.dataset.down = '';
      fire(['pointerdown', 'mousedown'], fx, fy);
      stage.after(120, () => {
        delete dot.dataset.down;
        fire(['pointerup', 'mouseup', 'click'], fx, fy);
      });
    },
    leave() {
      const target = area();
      dot.style.display = 'none';
      if (!target || stage.disposed) return;
      for (const type of ['pointerout', 'pointerleave', 'mouseout', 'mouseleave']) {
        const init = { bubbles: type.endsWith('out'), pointerId: 1, pointerType: 'mouse' };
        target.dispatchEvent(type.startsWith('pointer') ? new PointerEvent(type, init) : new MouseEvent(type, init));
      }
    },
    glide(points, ms) {
      return new Promise((resolve) => {
        const start = performance.now();
        const stop = stage.frame((t) => {
          // A frame time can be earlier than performance.now() at the call, so clamp at 0 too.
          const k = Math.min(1, Math.max(0, (t - start) / ms));
          const seg = Math.min(points.length - 2, Math.floor(k * (points.length - 1)));
          const local = k * (points.length - 1) - seg;
          const [x0, y0] = points[seg]!;
          const [x1, y1] = points[seg + 1]!;
          g.move(x0 + (x1 - x0) * local, y0 + (y1 - y0) * local);
          if (k >= 1) {
            stop();
            resolve();
          }
        });
      });
    },
  };
  return g;
}
