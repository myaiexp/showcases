// Music Box: the live session: crank and spring motor, pin editing, keys and the Transport that plays them
import { liveEars } from '../../shared/ears.ts';
import type { Fit } from '../../shared/canvas.ts';
import { openLive } from '../../shared/live.ts';
import { TUNE } from './data.ts';
import { build, type PinEvent } from './engine.ts';
import { cellAt } from './layout.ts';
import { Motor } from './motor.ts';
import { velocityOf } from './perform.ts';
import { STEPS, STEPS_PER_BAR, type Pins } from './pins.ts';
import { createBar, type Act } from './ui.ts';
import type { View } from './view.ts';

export interface Env {
  root: HTMLElement;
  fit: Fit;
  view: View;
  pins: Pins;
  /** Aborts when the host unmounts. */
  signal: AbortSignal;
  /** Aborts when cleanup begins: for listeners. */
  listen: AbortSignal;
  /** Registers a disposer; it runs at once if cleanup has already happened. */
  defer(fn: () => void): void;
  setFrame(fn: (clock: number, dt: number) => void): void;
}

/** The tines the idle box quivers through while it waits to be wound. */
const GHOST = [7, 9, 11, 9, 12, 10, 14, 11];

export async function startLive(env: Env): Promise<void> {
  const { view, pins, fit } = env;
  const live = await openLive(env.signal);
  if (!live) return;
  env.defer(() => live.dispose());
  const engine = await build();
  env.defer(() => engine.dispose());
  if (env.signal.aborted) return;
  const ears = liveEars(engine.out);
  env.defer(() => ears.dispose());
  engine.startPart((time, pin: PinEvent) => {
    const v = velocityOf(pin.tine);
    engine.pluck(pin.tine, time, v);
    engine.tick(time);
    live.show(time, () => view.pluck(pin.step, pin.tine, v));
  });
  engine.loadPins(pins);

  const motor = new Motor();
  let turns = 0;
  let pending = 0;
  let unroll = 0;
  let target = 0;
  let page = 0;
  let playing = false;
  let ghostAt = 0;
  let ghost = 0;
  let eighths = 0;

  const bar = createBar(env.root, (a) => act(a), env.listen);
  const gesture = (): void => void live.unlock();

  const addTurns = (d: number): void => {
    turns += d;
    motor.wind(d);
    const n = Math.floor(turns * 8);
    if (n > eighths && live.unlocked) engine.ratchetNow();
    eighths = n;
  };
  const setUnroll = (on: boolean): void => {
    target = on ? 1 : 0;
    bar.setUnrolled(on);
  };
  const act = (a: Act): void => {
    gesture();
    if (a === 'wind') pending = Math.min(3, pending + 0.75);
    else if (a === 'unroll') setUnroll(target === 0);
    else if (a === 'page') bar.setPage((page = 1 - page));
    else {
      pins.load(TUNE);
      engine.loadPins(pins);
    }
  };

  // The spring motor sets the Transport's tempo every 100 ms and is spent by what it plays.
  let lastMotor = performance.now();
  const motorTimer = window.setInterval(() => {
    const now = performance.now();
    const dt = (now - lastMotor) / 1000;
    lastMotor = now;
    if (!live.unlocked) return;
    if (motor.running && !playing) {
      playing = true;
      engine.run(motor.bpm);
    } else if (playing) {
      motor.step(dt);
      if (motor.running) engine.tempo(motor.bpm);
    }
    if (playing && !motor.running) {
      playing = false;
      engine.halt();
    }
  }, 100);
  env.defer(() => window.clearInterval(motorTimer));

  // Pointer: the crank turns by dragging round its hub (forward only, like a pawl); the sheet takes pins.
  type Drag = { id: number; crank: boolean; angle: number; on: boolean; cell: number };
  let drag: Drag | null = null;
  const canvas = fit.canvas;
  const local = (e: PointerEvent): { x: number; y: number } => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const paint = (x: number, y: number): void => {
    const cell = cellAt(view.layout, x, y, page);
    if (!drag || !cell) return;
    const key = cell.step * 16 + cell.tine;
    if (key === drag.cell) return;
    drag.cell = key;
    if (pins.has(cell.step, cell.tine) === drag.on) return;
    pins.set(cell.step, cell.tine, drag.on);
    engine.setPin(cell.step, cell.tine, drag.on);
    if (drag.on) {
      if (live.unlocked) engine.pluckNow(cell.tine, 0.7);
      view.pluck(cell.step, cell.tine, 0.7);
    }
  };
  const opts = { signal: env.listen };
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      gesture();
      env.root.focus({ preventScroll: true });
      const { x, y } = local(e);
      const L = view.layout;
      const a = Math.atan2(y - L.hub.y, x - L.hub.x);
      if (Math.hypot(x - L.hub.x, y - L.hub.y) <= L.crankR * 1.55) drag = { id: e.pointerId, crank: true, angle: a, on: false, cell: -1 };
      else if (target > 0.5) {
        const cell = cellAt(L, x, y, page);
        if (!cell) return;
        drag = { id: e.pointerId, crank: false, angle: 0, on: !pins.has(cell.step, cell.tine), cell: -1 };
        paint(x, y);
      } else return;
      canvas.setPointerCapture(e.pointerId);
    },
    opts,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { x, y } = local(e);
      if (!drag.crank) return paint(x, y);
      const a = Math.atan2(y - view.layout.hub.y, x - view.layout.hub.x);
      let d = a - drag.angle;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      drag.angle = a;
      if (d > 0) addTurns(d / (2 * Math.PI));
    },
    opts,
  );
  for (const type of ['pointerup', 'pointercancel'] as const) {
    canvas.addEventListener(type, (e) => void (drag?.id === e.pointerId && (drag = null)), opts);
  }
  env.root.addEventListener(
    'keydown',
    (e) => {
      if ((e.target as HTMLElement).tagName === 'BUTTON') return;
      if (e.key === ' ') act('wind');
      else if (e.key === 'u' || e.key === 'U') act('unroll');
      else return;
      e.preventDefault();
    },
    opts,
  );

  env.setFrame((clock, dt) => {
    const feed = Math.min(pending, 1.8 * dt);
    pending -= feed;
    if (feed > 0) addTurns(feed);
    unroll += (target - unroll) * Math.min(1, dt * 7);
    if (Math.abs(target - unroll) < 0.002) unroll = target;
    const stepPos = engine.stepPosNow();
    const L = view.layout;
    if (L.paged && playing) {
      const p = Math.floor((stepPos % STEPS) / STEPS_PER_BAR);
      if (p !== page) bar.setPage((page = p));
    }
    bar.showPage(L.paged && target > 0);
    const idle = !playing && turns < 0.01;
    if (idle && clock >= ghostAt) {
      view.pluck(-1, GHOST[ghost++ % GHOST.length]!, 0.4);
      ghostAt = clock + 0.85;
    }
    view.draw({ clock, stepPos, turns, energy: motor.energy, unroll, page, pins, hint: idle }, ears);
  });
}
