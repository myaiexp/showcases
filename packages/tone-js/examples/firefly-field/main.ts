// Firefly Field: six singing fireflies placed around you in 3D; a silent replay in cards, playable live
import * as Tone from 'tone';
import type { Cleanup, Mount, MountContext } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { CARD_SECONDS, FLY_COUNT, PLACE_HZ } from './data.ts';
import { build, type Engine } from './engine.ts';
import { focalFor, wrap, yawAt } from './flight.ts';
import { CARD_CALLS, perform } from './perform.ts';
import { newPose, poseAt } from './scene.ts';
import { createUi } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const silent: Ears = {
  sampleRate: 22050,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(512).fill(-Infinity),
  level: () => 0,
};

const TURN_RATE = 1.5;
const TAP_PX = 7;
const TAP_MS = 500;

const run = async (el: HTMLElement, { preview, signal }: MountContext, fail: { cleanup?: Cleanup }): Promise<Cleanup> => {
  const root = document.createElement('div');
  root.className = 'ff-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'ff-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit, preview);
  const ac = new AbortController();
  const pose = newPose();
  const noCalls: number[][] = Array.from({ length: FLY_COUNT }, () => []);
  let ears: Ears = silent;
  let yaw = 0;
  let raf = 0;
  const t0 = performance.now();
  let last = t0;
  let frame: (clock: number, dt: number) => number = () => 0;
  const loop = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const clock = frame((now - t0) / 1000, dt);
    view.draw(dt, clock, yaw, poseAt(clock, yaw, calls, pose), ears);
    raf = requestAnimationFrame(loop);
  };
  let calls: readonly (readonly number[])[] = noCalls;

  let disposers: (() => void)[] = [];
  let done = false;
  const cleanup = (): void => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    ac.abort();
    for (const d of disposers) d();
    disposers = [];
    view.dispose();
    fit.dispose();
    root.remove();
  };
  fail.cleanup = cleanup;
  signal.addEventListener('abort', cleanup, { once: true });

  const ui = createUi(root, preview, ac.signal, {
    hold: (d) => void (heldTurn.button = d),
    nudge: (d) => void (yaw = wrap(yaw + d * 0.4)),
    callAll: () => callAll(),
  });
  raf = requestAnimationFrame(loop);

  if (preview) {
    const replay = await renderPreview({
      seconds: CARD_SECONDS,
      signal,
      build,
      perform: (e, show) => perform(e, show, view),
    });
    if (!replay || done) return cleanup;
    ears = replay.ears;
    calls = CARD_CALLS;
    let loops = 0;
    frame = () => {
      const t = replay.tick();
      if (replay.loops !== loops) {
        loops = replay.loops;
        view.reset();
      }
      yaw = yawAt(t);
      return t;
    };
    return cleanup;
  }

  // ---- full view ---------------------------------------------------------------------------
  const heldTurn = { button: 0 as -1 | 0 | 1, key: 0 as -1 | 0 | 1 };
  const opened = await openLive(signal);
  if (!opened) return cleanup;
  const live = opened;
  if (done) {
    live.dispose();
    return cleanup;
  }
  disposers.push(() => live.dispose());
  const engine: Engine = await build();
  if (done) {
    engine.dispose();
    return cleanup;
  }
  disposers.unshift(() => {
    engine.stop();
    engine.onChirp = null;
    engine.dispose();
  });
  const liveEar = liveEars(engine.out);
  ears = liveEar;
  disposers.unshift(() => liveEar.dispose());
  engine.onChirp = (i, time) => live.show(time, () => view.flash(i));

  const callTimes: number[][] = Array.from({ length: FLY_COUNT }, () => []);
  calls = callTimes;
  let clockNow = 0;
  let started = false;
  let starting: Promise<void> | null = null;
  let lastPlace = -1;

  /** The first gesture unlocks audio (called synchronously inside the handler); the Transport starts once it runs. */
  const begin = (): Promise<void> => {
    starting ??= live.unlock().then(() => {
      if (done) return;
      engine.start();
      started = true;
    });
    return starting;
  };
  const whenStarted = (fn: () => void): void => void begin().then(() => !done && fn());
  const noteCall = (i: number, delta: number): void => {
    const list = callTimes[i]!;
    list.push(clockNow + delta);
    if (list.length > 4) list.shift();
  };
  const callOne = (i: number): void =>
    whenStarted(() => {
      const now = Tone.immediate();
      const at = engine.call(i, now + 0.02);
      noteCall(i, at - now);
      live.show(at, () => view.ring(i));
    });
  function callAll(): void {
    whenStarted(() => {
      const now = Tone.immediate();
      const at = engine.nextBar(now);
      engine.chorus(at);
      for (let i = 0; i < FLY_COUNT; i++) noteCall(i, at - now);
      live.show(at, () => {
        for (let i = 0; i < FLY_COUNT; i++) view.ring(i);
      });
    });
  }

  frame = (clock, dt) => {
    clockNow = clock;
    yaw = wrap(yaw + (heldTurn.button + heldTurn.key) * TURN_RATE * dt);
    // Panner positions are refreshed at a bounded rate, each with a short ramp.
    if (started && clock - lastPlace >= 1 / PLACE_HZ) {
      lastPlace = clock;
      poseAt(clock, yaw, calls, pose);
      const now = Tone.immediate();
      for (let i = 0; i < FLY_COUNT; i++) {
        const h = pose.heads[i]!;
        engine.place(i, h.x, h.y, h.f, now, 0.06);
      }
    }
    return clock;
  };

  // First touch anywhere: focus, unlock, retire the hint.
  root.addEventListener(
    'pointerdown',
    () => {
      root.focus({ preventScroll: true });
      void begin();
      ui.dismissHint();
    },
    { signal: ac.signal },
  );

  // One finger drags the head around; a short still touch taps whatever firefly is there.
  let drag: { id: number; x: number; y: number; at: number; yaw0: number; moved: boolean } | null = null;
  const local = (e: PointerEvent): [number, number] => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const opts = { signal: ac.signal };
  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        /* a pointer that already ended cannot be captured */
      }
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), yaw0: yaw, moved: false };
    },
    opts,
  );
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > TAP_PX || Math.abs(e.clientY - drag.y) > TAP_PX) drag.moved = true;
      // Dragging pulls the scene along with the finger, so the head turns the other way.
      if (drag.moved) yaw = wrap(drag.yaw0 - dx / focalFor(fit.w, fit.h));
    },
    opts,
  );
  const lift = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (e.type === 'pointerup' && !d.moved && performance.now() - d.at < TAP_MS) {
      const i = view.pick(...local(e));
      if (i >= 0) callOne(i);
    }
  };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) stage.addEventListener(type, lift, opts);

  const turnKeys: Record<string, -1 | 1> = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
  root.addEventListener(
    'keydown',
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const dir = turnKeys[e.key];
      const n = Number(e.key);
      if (dir) heldTurn.key = dir;
      else if (e.key === 'c' || e.key === 'C') callAll();
      else if (n >= 1 && n <= FLY_COUNT) callOne(n - 1);
      else return;
      e.preventDefault();
      void begin();
      ui.dismissHint();
    },
    opts,
  );
  root.addEventListener('keyup', (e) => void (turnKeys[e.key] && (heldTurn.key = 0)), opts);
  root.addEventListener('blur', () => void (heldTurn.key = 0), opts);

  // Start where the field is: the first positions are in place before any sound.
  poseAt(0, yaw, calls, pose);
  for (let i = 0; i < FLY_COUNT; i++) {
    const h = pose.heads[i]!;
    engine.place(i, h.x, h.y, h.f, Tone.immediate(), 0);
  }
  return cleanup;
};

/** Runs the mount; a rejection after setup still tears the piece down before it propagates. */
const mount: Mount = async (el, ctx) => {
  const fail: { cleanup?: Cleanup } = {};
  try {
    return await run(el, ctx, fail);
  } catch (e) {
    fail.cleanup?.();
    throw e;
  }
};

export default mount;
