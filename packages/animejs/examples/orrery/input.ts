// Orrery input: dragging a planet or the dial hand scrubs time, a tap focuses a planet, keys drive the machine
import { PLANETS, SPEEDS, YEAR_MS } from './data.ts';
import type { Body, Metrics, Scene } from './scene.ts';

const TAU = Math.PI * 2;
const wrap = (a: number): number => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

export interface Controls {
  scene: Scene;
  root: HTMLElement;
  metrics: () => Metrics;
  toWorld: (px: number, py: number) => { x: number; y: number };
  at: (body: Body, t: number) => { x: number; y: number };
  time: () => number;
  setTime: (t: number) => void;
  hold: (on: boolean) => void;
  focus: (index: number | null) => void;
  focused: () => number | null;
  speed: (rate: number) => void;
  togglePause: () => void;
  nudge: (years: number) => void;
}

export function bindInput(c: Controls, signal: AbortSignal): void {
  const { svg } = c.scene;
  type Drag = { kind: 'planet'; index: number; id: number; moved: number } | { kind: 'dial'; id: number };
  let drag: Drag | null = null;
  let last = { x: 0, y: 0 };

  const local = (e: PointerEvent): { x: number; y: number } => {
    const r = svg.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const scrubPlanet = (index: number, e: PointerEvent): void => {
    const body = c.scene.bodies[index]!;
    const p = local(e);
    const target = c.toWorld(p.x, p.y);
    const want = Math.atan2(target.y, target.x);
    // The planet's orbit is not a circle, so close in on the pointer in a few steps
    for (let i = 0; i < 4; i++) {
      const now = c.at(body, c.time());
      const err = wrap(want - Math.atan2(now.y, now.x));
      c.setTime(c.time() + (err / TAU) * body.data.period * YEAR_MS);
    }
  };

  const scrubDial = (e: PointerEvent): void => {
    const { dial } = c.metrics();
    const p = local(e);
    const want = Math.atan2(p.x - dial.x, -(p.y - dial.y)); // clockwise from twelve o'clock
    const have = ((c.time() / YEAR_MS) % 1) * TAU;
    c.setTime(c.time() + (wrap(want - have) / TAU) * YEAR_MS);
  };

  // touch-action does not apply to SVG shapes, so a touch that starts on a planet or the dial opts out of page scroll here
  svg.addEventListener('touchstart', e => {
    if ((e.target as Element).closest('[data-planet], .dial')) e.preventDefault();
  }, { signal, passive: false });

  svg.addEventListener('pointerdown', e => {
    const target = e.target as Element;
    const planet = target.closest('[data-planet]');
    const dial = target.closest('.dial');
    if (!planet && !dial) return;
    c.root.focus({ preventScroll: true });
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {
      // a pointer that is already gone has nothing to capture
    }
    last = { x: e.clientX, y: e.clientY };
    if (planet) {
      drag = { kind: 'planet', index: PLANETS.findIndex(p => p.id === planet.getAttribute('data-planet')), id: e.pointerId, moved: 0 };
    } else {
      drag = { kind: 'dial', id: e.pointerId };
      c.hold(true);
      scrubDial(e);
    }
  }, { signal });

  svg.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.kind === 'dial') return scrubDial(e);
    drag.moved += Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY };
    if (drag.moved > 6) {
      c.hold(true);
      scrubPlanet(drag.index, e);
    }
  }, { signal });

  const release = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    const done = drag;
    drag = null;
    c.hold(false);
    if (done.kind === 'planet' && done.moved <= 6 && e.type === 'pointerup') c.focus(done.index);
  };
  svg.addEventListener('pointerup', release, { signal });
  svg.addEventListener('pointercancel', release, { signal });

  c.root.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // leave browser shortcuts alone
    if (e.target !== c.root) return; // a focused button keeps its own Space and Enter
    const f = c.focused();
    const speed = SPEEDS.find(s => s.key === e.key);
    if (speed) c.speed(speed.rate);
    else if (e.key === ' ') c.togglePause();
    else if (e.key === 'Escape') c.focus(null);
    else if (e.key === 'f' || e.key === 'F') c.focus(f === null ? 0 : (f + 1) % PLANETS.length);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      if (f !== null) c.focus((f + dir + PLANETS.length) % PLANETS.length);
      else c.nudge(dir * 0.25);
    } else return;
    e.preventDefault();
  }, { signal });
}
