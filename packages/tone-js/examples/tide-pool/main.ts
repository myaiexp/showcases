// Tide Pool: generative ambient in a rock pool; drop pebbles, drag creatures, fill and drain the tide
import * as Tone from 'tone';
import type { Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { CARD_SECONDS, CHORDS, PEBBLE_HI, PEBBLE_LO } from './data.ts';
import { build, type Engine } from './engine.ts';
import { chordIndexAt, pebbleTone } from './harmony.ts';
import { perform } from './perform.ts';
import { createControls } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const silent: Ears = {
  sampleRate: 22050,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(512).fill(-Infinity),
  level: () => 0,
};

const START = { tide: 0.5, depth: 0.55 };
const PEBBLE_GAP = 0.06;
const PAN_EVERY = 0.25;

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'tp-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'tp-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const ac = new AbortController();
  let ears: Ears = silent;
  let raf = 0;
  let last = performance.now();
  let frame: () => number | undefined = () => undefined;
  const loop = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const at = frame();
    view.draw(dt, ears, at);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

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
  signal.addEventListener('abort', cleanup, { once: true });

  try {
    if (preview) {
      const replay = await renderPreview({
        seconds: CARD_SECONDS,
        signal,
        build,
        perform: (e, show) => perform(e, show, { pulse: view.pulse, ripple: (u, v, m) => view.ripple(u, v, m) }),
      });
      if (!replay || done) return cleanup;
      ears = replay.ears;
      let loops = 0;
      frame = () => {
        const t = replay.tick();
        if (replay.loops !== loops) {
          loops = replay.loops;
          view.reset();
        }
        return t;
      };
      return cleanup;
    }

    // ---- full view ---------------------------------------------------------------------------
    const live = await openLive(signal);
    if (!live) return cleanup;
    disposers.push(() => live.dispose());
    if (done) {
      live.dispose();
      return cleanup;
    }
    const engine: Engine = await build();
    if (done) {
      // Unmounted while building: cleanup already ran without these.
      engine.dispose();
      live.dispose();
      return cleanup;
    }
    disposers.unshift(() => engine.dispose());
    const liveEar = liveEars(engine.out);
    ears = liveEar;
    disposers.unshift(() => liveEar.dispose());
    Object.assign(engine.hooks, {
      note: (i: number, midi: number, time: number) => live.show(time, () => view.pulse(i, midi)),
    });
    engine.setTide(START.tide);
    engine.setDepth(START.depth);

    let wanted = false;
    let lastPebble = 0;
    let panAt = 0;
    const toggle = (): void => {
      const ready = live.unlock();
      controls.dismissHint();
      wanted = !wanted;
      controls.setRunning(wanted);
      const apply = (): void => {
        if (done) return;
        if (wanted && !engine.running) engine.start(Tone.now());
        else if (!wanted && engine.running) engine.stop(Tone.now());
      };
      if (live.unlocked) apply();
      else void ready.then(apply);
    };
    const controls = createControls(
      root,
      stage,
      ac.signal,
      { toggle, tide: (v) => engine.setTide(v), depth: (v) => engine.setDepth(v) },
      START,
    );

    /** Drops a pebble at canvas pixel (px, py): a chord tone by distance, on the next 16th while the pool runs. */
    const pebble = (px: number, py: number): void => {
      const now = performance.now();
      if (now - lastPebble < PEBBLE_GAP * 1000) return;
      lastPebble = now;
      const { u, v, r } = view.toPool(px, py);
      const play = (): void => {
        if (done) return;
        const t = engine.nextStep();
        const idx = engine.running ? chordIndexAt(Tone.getTransport().getTicksAtTime(t), Tone.getTransport().PPQ) : engine.chord();
        const midi = pebbleTone(CHORDS[idx]!, r, PEBBLE_LO, PEBBLE_HI);
        if (!engine.pebble(midi, Math.max(-0.9, Math.min(0.9, u * 0.85)), t, 0.65)) return;
        live.show(t, () => view.ripple(u, v, midi));
      };
      if (live.unlocked) play();
      else void live.unlock().then(play);
    };

    const drags = new Map<number, number>();
    const at = (e: PointerEvent): [number, number] => {
      const rect = stage.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };
    const opts = { signal: ac.signal };
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      void live.unlock();
      root.focus({ preventScroll: true });
      controls.dismissHint();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that already ended cannot be captured.
      }
      const [x, y] = at(e);
      const c = view.creatureAt(x, y);
      if (c >= 0) drags.set(e.pointerId, c);
      else pebble(x, y);
    }, opts);
    stage.addEventListener('pointermove', (e) => {
      const c = drags.get(e.pointerId);
      if (c !== undefined) view.drag(c, ...at(e));
    }, opts);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      stage.addEventListener(type, (e) => void drags.delete(e.pointerId), opts);
    }

    root.addEventListener('keydown', (e) => {
      if (e.target !== root || e.ctrlKey || e.metaKey || e.altKey) return;
      const nudges: Record<string, () => void> = {
        ArrowLeft: () => controls.nudge('tide', -0.08),
        ArrowRight: () => controls.nudge('tide', 0.08),
        ArrowDown: () => controls.nudge('depth', -0.08),
        ArrowUp: () => controls.nudge('depth', 0.08),
        ' ': toggle,
        Enter: toggle,
        p: () => {
          if (e.repeat) return;
          const a = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random()) * Math.min(fit.w, fit.h) * 0.4;
          controls.dismissHint();
          pebble(fit.w / 2 + Math.cos(a) * rad, fit.h / 2 + Math.sin(a) * rad);
        },
      };
      const fn = nudges[e.key];
      if (fn) {
        e.preventDefault();
        fn();
      }
    }, opts);

    // Keep each creature's stereo position with where it is drawn.
    frame = () => {
      const now = performance.now();
      if (engine.running && now - panAt > PAN_EVERY * 1000) {
        panAt = now;
        for (let i = 0; i < 5; i++) engine.pan(i, view.position(i).u * 0.85, Tone.now(), PAN_EVERY);
      }
      return undefined;
    };
  } catch (err) {
    cleanup();
    throw err;
  }
  return cleanup;
};

export default mount;
