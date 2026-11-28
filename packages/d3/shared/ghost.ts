// Scripted pointer for cards: the mouse events D3's behaviours read, shown as a dot

/**
 * Cards take no pointer input, so a card that shows d3-drag, d3-zoom, d3-brush or a
 * `selection.on('pointermove')` listener fires the events itself. Positions are in the
 * target's own coordinates, the ones `d3.pointer(event, target)` reports: user space for an
 * SVG element, CSS px from the top-left for an HTML element or canvas.
 *
 * d3-drag, d3-zoom and d3-brush start a gesture on `mousedown` at the element and then listen
 * for `mousemove`/`mouseup` on `event.view` (the window). Window listeners are page-wide, so
 * two gestures at once would both follow each other's moves: `drag()` runs one at a time per
 * page, queued. Every mouse event carries `view: window`; d3-drag reads `event.view` and
 * throws without it.
 */
export interface Ghost {
  /** Fires pointermove and mousemove on `target` at (x, y). */
  move(target: Element, x: number, y: number): void;
  /** Enters `target` (pointerover/enter, mouseover/enter) and moves to (x, y). */
  hover(target: Element, x: number, y: number): void;
  /** Leaves `target` (pointerout/leave, mouseout/leave) and hides the dot. */
  leave(target: Element): void;
  click(target: Element, x: number, y: number): void;
  dblclick(target: Element, x: number, y: number): void;
  /** One wheel notch; negative `deltaY` zooms d3-zoom in. */
  wheel(target: Element, x: number, y: number, deltaY: number): void;
  /** Moves over `target` through `points` in `ms`, unpressed, firing moves every frame. */
  glide(target: Element, points: [number, number][], ms: number): Promise<void>;
  /**
   * Presses at points[0] on `target`, moves through the rest in `ms` with the button held
   * (moves go to the window, as for a real drag), and releases. Queued page-wide.
   */
  drag(target: Element, points: [number, number][], ms: number): Promise<void>;
  dispose(): void;
}

let queue: Promise<unknown> = Promise.resolve();

/** Client coordinates of (x, y) in `target`'s own coordinate system. */
function toClient(target: Element, x: number, y: number): { clientX: number; clientY: number } {
  if (target instanceof SVGGraphicsElement || target instanceof SVGSVGElement) {
    const ctm = target.getScreenCTM();
    if (ctm) {
      const p = new DOMPoint(x, y).matrixTransform(ctm);
      return { clientX: p.x, clientY: p.y };
    }
  }
  const r = target.getBoundingClientRect();
  return { clientX: r.left + target.clientLeft + x, clientY: r.top + target.clientTop + y };
}

export function createGhost(root: HTMLElement, alive: () => boolean): Ghost {
  const dot = document.createElement('div');
  dot.className = 'd3-ghost';
  let disposed = false;
  const live = (): boolean => !disposed && alive();

  const place = (target: Element, x: number, y: number) => {
    const c = toClient(target, x, y);
    const r = root.getBoundingClientRect();
    if (!dot.isConnected) root.append(dot);
    dot.style.left = `${c.clientX - r.left}px`;
    dot.style.top = `${c.clientY - r.top}px`;
    return c;
  };
  const init = (c: { clientX: number; clientY: number }, extra: MouseEventInit = {}): PointerEventInit => ({
    ...c,
    bubbles: true,
    cancelable: true,
    composed: true,
    view: window,
    pointerId: 1,
    isPrimary: true,
    pointerType: 'mouse',
    ...extra,
  });
  const fire = (target: EventTarget, type: string, c: { clientX: number; clientY: number }, extra: MouseEventInit = {}) => {
    const opts = init(c, extra);
    if (type.startsWith('pointer')) target.dispatchEvent(new PointerEvent(type, opts));
    else target.dispatchEvent(new MouseEvent(type, opts));
  };
  const frames = (ms: number, step: (t: number) => void): Promise<void> =>
    new Promise((resolve) => {
      const start = performance.now();
      const tick = (now: number) => {
        if (!live()) return resolve();
        const t = Math.min(1, (now - start) / Math.max(1, ms));
        step(t);
        if (t >= 1) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  const along = (points: [number, number][], t: number): [number, number] => {
    const n = points.length - 1;
    if (n <= 0) return points[0] ?? [0, 0];
    const u = t * n;
    const i = Math.min(n - 1, Math.floor(u));
    const a = points[i] ?? [0, 0];
    const b = points[i + 1] ?? a;
    const k = u - i;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };

  const g: Ghost = {
    move(target, x, y) {
      if (!live()) return;
      const c = place(target, x, y);
      fire(target, 'pointermove', c);
      fire(target, 'mousemove', c);
    },
    hover(target, x, y) {
      if (!live()) return;
      const c = place(target, x, y);
      fire(target, 'pointerover', c);
      fire(target, 'pointerenter', c, { bubbles: false });
      fire(target, 'mouseover', c);
      fire(target, 'mouseenter', c, { bubbles: false });
      g.move(target, x, y);
    },
    leave(target) {
      if (!live()) return;
      const c = { clientX: -1e4, clientY: -1e4 };
      fire(target, 'pointerout', c);
      fire(target, 'pointerleave', c, { bubbles: false });
      fire(target, 'mouseout', c);
      fire(target, 'mouseleave', c, { bubbles: false });
      dot.remove();
    },
    click(target, x, y) {
      if (!live()) return;
      const c = place(target, x, y);
      fire(target, 'pointerdown', c, { button: 0, buttons: 1 });
      fire(target, 'mousedown', c, { button: 0, buttons: 1 });
      fire(target, 'pointerup', c, { button: 0 });
      fire(target, 'mouseup', c, { button: 0 });
      fire(target, 'click', c, { button: 0, detail: 1 });
    },
    dblclick(target, x, y) {
      if (!live()) return;
      g.click(target, x, y);
      const c = place(target, x, y);
      fire(target, 'dblclick', c, { button: 0, detail: 2 });
    },
    wheel(target, x, y, deltaY) {
      if (!live()) return;
      const c = place(target, x, y);
      target.dispatchEvent(new WheelEvent('wheel', { ...init(c), deltaY, deltaMode: 0 }));
    },
    glide(target, points, ms) {
      return frames(ms, (t) => {
        const [x, y] = along(points, t);
        g.move(target, x, y);
      });
    },
    drag(target, points, ms) {
      const run = async (): Promise<void> => {
        if (!live() || points.length === 0) return;
        const [x0, y0] = points[0] ?? [0, 0];
        let c = place(target, x0, y0);
        dot.dataset.down = '';
        fire(target, 'pointerdown', c, { button: 0, buttons: 1 });
        fire(target, 'mousedown', c, { button: 0, buttons: 1 });
        await frames(ms, (t) => {
          const [x, y] = along(points, t);
          c = place(target, x, y);
          fire(target, 'pointermove', c, { buttons: 1 });
          fire(window, 'mousemove', c, { buttons: 1 });
        });
        delete dot.dataset.down;
        // Released even when the mount went away mid-drag, so no gesture stays open on the page.
        fire(target, 'pointerup', c, { button: 0 });
        fire(window, 'mouseup', c, { button: 0 });
      };
      const next = queue.then(run, run);
      queue = next.catch(() => undefined);
      return next;
    },
    dispose() {
      disposed = true;
      dot.remove();
    },
  };
  return g;
}
