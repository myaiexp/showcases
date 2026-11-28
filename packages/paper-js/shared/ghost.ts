// Card pointer: View#dispatchMouseEvent, one gesture at a time page-wide
//
// Paper keeps one set of mouse state for the whole page (the pressed flag, the hovered, pressed
// and dragged items, the last point), shared by every view. Two cards hovering or dragging at
// once would hand each other mouseenter/mouseleave and drags, so every gesture takes a page-wide
// turn. While a ghost holds the button down, real mouse moves and releases are kept from reaching
// Paper's document listeners, or the reader's mouse would steer the card's drag.

import paper from 'paper';

type Pt = paper.Point | readonly [number, number];

export interface Ghost {
  /** Moves without pressing, through `points` (project coordinates), over `ms`. */
  hover(points: readonly Pt[], ms?: number): Promise<void>;
  /** Presses at the first point, drags through the rest over `ms`, releases at the last. */
  drag(points: readonly Pt[], ms?: number): Promise<void>;
  /** Moves to `at`, then presses and releases there. */
  click(at: Pt): Promise<void>;
  /** A key press and release, through View#dispatchKeyEvent. */
  key(key: string, character?: string): void;
}

let queue: Promise<void> = Promise.resolve();
/** Runs one gesture after every gesture queued before it, on any card. */
function turn(gesture: () => Promise<void>): Promise<void> {
  const next = queue.then(gesture, gesture);
  queue = next.catch(() => undefined);
  return next;
}

let holding = 0;
const swallow = (e: Event): void => {
  if (holding > 0 && e.isTrusted) e.stopPropagation();
};
function hold(on: boolean): void {
  const was = holding;
  holding += on ? 1 : -1;
  const types = ['mousemove', 'mouseup', 'touchmove', 'touchend'];
  if (was === 0 && holding === 1) for (const t of types) window.addEventListener(t, swallow, true);
  if (was === 1 && holding === 0) for (const t of types) window.removeEventListener(t, swallow, true);
}

const frame = (): Promise<number> => new Promise((r) => requestAnimationFrame(r));

export function createGhost(
  view: paper.View,
  host: HTMLElement,
  alive: () => boolean,
  onDispose: (fn: () => void) => void,
): Ghost {
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;
    border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 0 2px rgba(0,0,0,.45);
    pointer-events:none;opacity:0;transition:opacity .2s,transform .12s;z-index:2`;
  host.append(dot);
  let pressed: paper.Point | null = null;

  const toPoint = (p: Pt): paper.Point => (Array.isArray(p) ? new paper.Point(p[0], p[1]) : (p as paper.Point));
  const show = (p: paper.Point): void => {
    const v = view.projectToView(p);
    dot.style.left = `${v.x}px`;
    dot.style.top = `${v.y}px`;
    dot.style.opacity = '1';
  };
  const send = (type: 'mousedown' | 'mousemove' | 'mouseup', p: paper.Point): void => {
    show(p);
    view.dispatchMouseEvent(type, p);
  };
  const press = (p: paper.Point): void => {
    pressed = p;
    hold(true);
    dot.style.transform = 'scale(.7)';
    send('mousedown', p);
  };
  const release = (p: paper.Point): void => {
    if (!pressed) return;
    pressed = null;
    dot.style.transform = '';
    try {
      view.dispatchMouseEvent('mouseup', p);
    } finally {
      hold(false);
    }
  };
  // Runs before the stage frees the scope, so Paper's page-wide pressed flag never stays set.
  onDispose(() => {
    if (pressed) release(pressed);
    dot.remove();
  });

  /** Sends a move for every frame along the polyline; false when the card went away. */
  async function travel(points: paper.Point[], ms: number): Promise<boolean> {
    const lens = points.slice(1).map((p, i) => p.getDistance(points[i]!));
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    const start = performance.now();
    for (;;) {
      const now = await frame();
      if (!alive()) return false;
      let d = Math.min(1, (now - start) / ms) * total;
      let i = 0;
      while (i < lens.length - 1 && d > lens[i]!) d -= lens[i++]!;
      const a = points[i]!;
      const b = points[Math.min(i + 1, points.length - 1)]!;
      const p = a.add(b.subtract(a).multiply(lens[i] ? Math.min(1, d / lens[i]!) : 1));
      send('mousemove', p);
      if (now - start >= ms) return true;
    }
  }

  return {
    hover(points, ms = 900) {
      return turn(async () => {
        if (!alive() || points.length === 0) return;
        const pts = points.map(toPoint);
        send('mousemove', pts[0]!);
        await travel(pts, ms);
      });
    },
    drag(points, ms = 900) {
      return turn(async () => {
        if (!alive() || points.length === 0) return;
        const pts = points.map(toPoint);
        send('mousemove', pts[0]!);
        press(pts[0]!);
        try {
          if (await travel(pts, ms)) release(pts[pts.length - 1]!);
        } finally {
          if (pressed && alive()) release(pressed);
        }
      });
    },
    click(at) {
      return turn(async () => {
        if (!alive()) return;
        const p = toPoint(at);
        send('mousemove', p);
        press(p);
        await frame();
        if (alive()) release(p);
      });
    },
    key(key, character) {
      if (!alive()) return;
      view.dispatchKeyEvent('keydown', key, character === undefined ? {} : { character });
      view.dispatchKeyEvent('keyup', key);
    },
  };
}
