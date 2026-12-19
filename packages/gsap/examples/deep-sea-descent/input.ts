// Deep Sea Descent: wheel, touch and drag (Observer), keys on the root, and the on-screen buttons
import { gsap } from 'gsap';
import { Observer } from 'gsap/Observer';
import type { Scene } from './scene.ts';
import { ZONES } from './zones.ts';

gsap.registerPlugin(Observer);

export interface Steering {
  /** Moves one zone down (1) or up (-1); the caller applies its lock. */
  step(dir: number): void;
  goTo(i: number): void;
  /** Whether the descent can still move in that direction. */
  canMove(dir: number): boolean;
}

const LOCK_MS = 750;
/** After a step, a trackpad's momentum in the same direction is still ours, not the page's. */
const GRACE_MS = 600;

export function bindInput(ui: Scene, signal: AbortSignal, s: Steering): Observer {
  const { root } = ui;
  let last = 0;
  let lastDir = 0;
  // One gesture is one step: a short lock swallows the rest of a wheel flick or a drag
  const gated = (dir: number): void => {
    const now = performance.now();
    if (now - last < LOCK_MS || !s.canMove(dir)) return;
    last = now;
    lastDir = dir;
    s.step(dir);
  };

  // wheelSpeed -1 makes wheel-down, swipe-up and drag-up all report "up": the next zone.
  // The Observer never calls preventDefault; the listener below decides about the page's scroll.
  const observer = Observer.create({
    target: root,
    type: 'wheel,touch,pointer',
    tolerance: 10,
    dragMinimum: 8,
    wheelSpeed: -1,
    preventDefault: false,
    ignore: '.ds-ctl',
    // The top band is left to the page: a touch there scrolls it, and starts no step
    ignoreCheck: (e) => e.type !== 'wheel' && !!(e.target instanceof Element && e.target.closest('.ds-band')),
    onUp: () => gated(1),
    onDown: () => gated(-1),
  });

  // Take the wheel only while the descent can still move that way: at the surface or the
  // floor the page scrolls on. Horizontal wheels and pinch-zoom (ctrl) are never ours.
  root.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const dir = Math.sign(e.deltaY);
      if (dir !== 0 && (s.canMove(dir) || (dir === lastDir && performance.now() - last < GRACE_MS))) e.preventDefault();
    },
    { passive: false, signal },
  );

  // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
  root.tabIndex = 0;
  root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal });
  root.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const onButton = e.target instanceof Element && e.target.closest('button');
      let dir = 0;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !onButton)) dir = 1;
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
      else if ((e.key === 'Home' && s.canMove(-1)) || (e.key === 'End' && s.canMove(1))) {
        e.preventDefault();
        s.goTo(e.key === 'Home' ? 0 : ZONES.length - 1);
        return;
      } else return;
      // At either end the key falls through to the page
      if (!s.canMove(dir)) return;
      e.preventDefault();
      s.step(dir);
    },
    { signal },
  );

  for (const b of ui.buttons) b.addEventListener('click', () => s.step(Number(b.dataset.dir)), { signal });
  for (const d of ui.dots) d.addEventListener('click', () => s.goTo(Number(d.dataset.zone)), { signal });
  return observer;
}
