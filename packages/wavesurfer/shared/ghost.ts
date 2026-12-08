// Scripted pointer: real PointerEvents on a waveform element, shown as a dot
//
// Cards have no pointer, so an example about clicking, dragging or hovering gets its input
// from here. wavesurfer.js draws in a shadow root, so pass the element inside it:
// `ws.getWrapper()` for the waveform, `region.element` for a region. Events are composed and
// bubble, so the library's window-level drag listeners hear them too. Real input over the
// element pauses the ghost; it picks up again a few seconds after the reader's pointer leaves.
import type { Stage } from './stage.ts';

export type XY = readonly [number, number];

export interface WanderOptions {
  /** Loop speed (default 1: one figure in about 12 s). */
  speed?: number;
  /** Distance kept from the element's edges, as a fraction of its size (default 0.12). */
  margin?: number;
}

export interface Ghost {
  /** Hover along a slow looping figure across the element until `still()`. */
  wander(o?: WanderOptions): void;
  /** Stops wandering and leaves the pointer where it is. */
  still(): void;
  /** Glides to a point without pressing. */
  hover(x: number, y: number, ms?: number): Promise<void>;
  /** Presses at the first point, follows the path over `ms`, releases at the last. */
  drag(path: readonly XY[], ms?: number): Promise<void>;
  /** Glides to a point, then presses, releases and clicks there. */
  tap(x: number, y: number): Promise<void>;
  /** Two taps in quick succession, then a dblclick. */
  doubleTap(x: number, y: number): Promise<void>;
  /** Moves off the element: pointerout and pointerleave, and hides the dot. */
  leave(): void;
  /** True while the reader's own pointer is over the element (full view only). */
  readonly user: boolean;
}

const QUIET_MS = 2500;
let nextPointerId = 7000;

/** Points every ~4 px along a polyline. */
function resample(path: readonly XY[], steps: number): XY[] {
  if (path.length < 2) return Array.from({ length: steps + 1 }, () => path[0] ?? [0, 0]);
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const d = Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
    lens.push(d);
    total += d;
  }
  const out: XY[] = [];
  let i = 0;
  let acc = 0;
  for (let k = 0; k <= steps; k++) {
    const target = (total * k) / steps;
    while (i < lens.length - 1 && acc + lens[i]! < target) acc += lens[i++]!;
    const t = lens[i]! > 0 ? Math.min(1, (target - acc) / lens[i]!) : 0;
    const a = path[i]!;
    const b = path[i + 1]!;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

export function createGhost(stage: Stage, target: Element): Ghost {
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;left:0;top:0;z-index:35;width:12px;height:12px;margin:-6px 0 0 -6px;
    border-radius:50%;border:2px solid #ffd166;box-shadow:0 0 6px rgba(0,0,0,0.6);pointer-events:none;
    opacity:0;transition:opacity 200ms,background 80ms`;
  stage.root.append(dot);
  stage.onDispose(() => dot.remove());

  const id = nextPointerId++;
  let pos: XY = [-1, -1];
  let down = false;
  let inside = false;
  let userUntil = 0;
  const userActive = (): boolean => performance.now() < userUntil;

  // A trusted event is the reader's own hand: the ghost steps aside while it is there.
  const mark = (e: Event): void => {
    if (!e.isTrusted) return;
    userUntil = e.type === 'pointerout' || e.type === 'pointerleave' ? performance.now() + QUIET_MS : Infinity;
    dot.style.opacity = '0';
  };
  for (const type of ['pointermove', 'pointerdown', 'pointerout', 'pointerleave']) {
    target.addEventListener(type, mark, { signal: stage.signal, capture: true });
  }

  const fire = (type: string, p: XY): void => {
    const r = target.getBoundingClientRect();
    const init = {
      bubbles: true,
      composed: true,
      cancelable: true,
      clientX: r.left + p[0],
      clientY: r.top + p[1],
      button: type === 'pointermove' || type === 'pointerover' ? -1 : 0,
      buttons: down ? 1 : 0,
    };
    target.dispatchEvent(
      type === 'click' || type === 'dblclick'
        ? new MouseEvent(type, init)
        : new PointerEvent(type, { ...init, pointerId: id, pointerType: 'mouse', isPrimary: true }),
    );
  };

  const place = (p: XY): void => {
    pos = p;
    const r = target.getBoundingClientRect();
    const base = stage.root.getBoundingClientRect();
    dot.style.transform = `translate(${r.left - base.left + p[0]}px, ${r.top - base.top + p[1]}px)`;
    dot.style.background = down ? 'rgba(255,209,102,0.85)' : 'transparent';
    dot.style.opacity = '1';
  };

  const moveTo = (p: XY): void => {
    if (userActive()) return;
    if (!inside) {
      inside = true;
      fire('pointerover', p);
    }
    place(p);
    fire('pointermove', p);
  };

  const glide = async (to: XY, ms: number): Promise<void> => {
    const from: XY = pos[0] < 0 ? to : pos;
    const steps = Math.max(1, Math.round(ms / 16));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      const e = t * t * (3 - 2 * t);
      moveTo([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]);
      await stage.wait(16);
    }
  };

  let stopWander: (() => void) | null = null;

  return {
    get user() {
      return userActive();
    },
    wander(o = {}) {
      stopWander?.();
      const speed = o.speed ?? 1;
      const m = o.margin ?? 0.12;
      let t = 0;
      stopWander = stage.frame((_now, dt) => {
        if (userActive()) return;
        t += dt * speed;
        const r = target.getBoundingClientRect();
        const w = r.width;
        const h = r.height;
        if (!w || !h) return;
        const x = w / 2 + (w / 2 - w * m) * Math.sin(t * 0.53);
        const y = h / 2 + (h / 2 - h * m) * Math.sin(t * 0.79 + 0.6);
        moveTo([x, y]);
      });
    },
    still() {
      stopWander?.();
      stopWander = null;
    },
    async hover(x, y, ms = 500) {
      await glide([x, y], ms);
    },
    async drag(path, ms = 900) {
      if (!path.length) return;
      await glide(path[0]!, 300);
      if (userActive()) return;
      down = true;
      place(path[0]!);
      fire('pointerdown', path[0]!);
      const steps = Math.max(2, Math.round(ms / 16));
      for (const p of resample(path, steps)) {
        moveTo(p);
        await stage.wait(16);
      }
      down = false;
      const end = path[path.length - 1]!;
      place(end);
      fire('pointerup', end);
    },
    async tap(x, y) {
      await glide([x, y], 400);
      if (userActive()) return;
      down = true;
      place([x, y]);
      fire('pointerdown', [x, y]);
      await stage.wait(90);
      down = false;
      place([x, y]);
      fire('pointerup', [x, y]);
      fire('click', [x, y]);
    },
    async doubleTap(x, y) {
      await glide([x, y], 400);
      if (userActive()) return;
      for (let k = 0; k < 2; k++) {
        down = true;
        place([x, y]);
        fire('pointerdown', [x, y]);
        await stage.wait(60);
        down = false;
        place([x, y]);
        fire('pointerup', [x, y]);
        fire('click', [x, y]);
        await stage.wait(60);
      }
      fire('dblclick', [x, y]);
    },
    leave() {
      if (!inside || userActive()) return;
      inside = false;
      fire('pointerout', pos);
      fire('pointerleave', pos);
      dot.style.opacity = '0';
    },
  };
}
