// Grain Field: two fingers granulate a recording the piece made in code, over a field of stalks
import * as Tone from 'tone';
import type { Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { CARD_RATE, idle } from '../../shared/render.ts';
import { renderPreview } from '../../shared/replay.ts';
import { DRIFTS, PITCH_LABELS } from './data.ts';
import { build, type Engine } from './engine.ts';
import { advance, aim as aimScanner, newScanner, peaks, PITCHES, SOURCE_SECONDS, type Scanner } from './grains.ts';
import { attachPointers } from './input.ts';
import { aimFor, perform } from './perform.ts';
import { CARD_SECONDS, FINGERS, finger, modeAt } from './script.ts';
import { renderRecording } from './source.ts';
import { createControls, settingForKey, type Setting } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const silent: Ears = {
  sampleRate: CARD_RATE,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(512).fill(-Infinity),
  level: () => 0,
};
const PARK_MS = 3000;

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'gf-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'gf-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const scanners: Scanner[] = Array.from({ length: FINGERS }, () => newScanner());
  const scene = { scanners, duration: SOURCE_SECONDS, tape: null as number | null, ghost: !preview };

  const ac = new AbortController();
  let ears: Ears = silent;
  let raf = 0;
  let last = performance.now();
  let frame: (dt: number) => void = () => {};
  const loop = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
    view.draw(dt, ears, scene);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  let disposers: (() => void)[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  let done = false;
  const cleanup = (): void => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    ac.abort();
    for (const t of timers) clearTimeout(t);
    for (const d of disposers) d();
    disposers = [];
    view.dispose();
    fit.dispose();
    root.remove();
  };
  signal.addEventListener('abort', cleanup, { once: true });

  const controls = preview ? null : createControls(root, ac.signal, (id) => change(id));
  controls?.say('Making the recording', 'A chord pad, a bell tune and plucked roots, rendered in code.');
  let change: (id: Setting) => void = () => {};

  try {
    // A queued card render may hold Tone's global context (22050 Hz): wait for it before reading the live rate.
    if (!preview) await idle();
    if (done) return cleanup;
    const rate = preview ? CARD_RATE : Tone.getContext().sampleRate;
    const recording = await renderRecording(signal, rate);
    if (!recording || done) return cleanup;
    const duration = recording[0]!.length / rate;
    scene.duration = duration;
    view.setPeaks(peaks(recording, 256));

    if (preview) {
      const replay = await renderPreview({ seconds: CARD_SECONDS, signal, build: () => build(recording), perform: (e) => perform(e) });
      if (!replay || done) return cleanup;
      ears = replay.ears;
      let loops = 0;
      frame = (dt) => {
        const t = replay.tick();
        if (replay.loops !== loops) {
          loops = replay.loops;
          view.reset();
          for (const s of scanners) s.phase = 0;
        }
        const mode = modeAt(t);
        scanners.forEach((s, i) => {
          const f = finger(i, t);
          s.down = f.down;
          aimScanner(s, f.x, f.y, { freeze: mode.freeze, rate: DRIFTS[mode.drift]!.rate, reverse: mode.reverse, duration });
          if (f.down) advance(s, dt);
        });
      };
      return cleanup;
    }

    // ---- full view ---------------------------------------------------------------------------
    const live = await openLive(signal);
    if (!live) return cleanup;
    if (done) {
      live.dispose();
      return cleanup;
    }
    disposers.push(() => live.dispose());
    const engine: Engine = await build(recording);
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
    controls!.say('Touch the field', 'Left to right moves through the recording, up and down sets the grain size. Two fingers play two scanners.');

    let pitch = 2;
    let drift = 1;
    let freeze = false;
    let reverse = false;
    let tape: number | null = null;
    let lastPos = 0;
    const settings = () => ({ freeze, rate: DRIFTS[drift]!.rate, reverse, duration });

    const steer = (i: number, x: number, y: number): void => {
      const s = scanners[i]!;
      aimScanner(s, x, y, settings());
      engine.aim(i, aimFor(s, i, PITCHES[pitch]!, duration));
    };
    const steerAll = (): void => scanners.forEach((s, i) => s.down && steer(i, s.x, s.y));
    const setTape = (on: boolean): void => {
      const was = tape !== null;
      if (on) {
        controls!.dismissHint();
        const from = scanners.find((s) => s.down)?.pos ?? lastPos;
        tape = from;
        const u = live.unlock();
        void u.then(() => tape !== null && engine.tape(true, from, Tone.immediate()));
      } else {
        tape = null;
        if (was) engine.tape(false, 0, Tone.immediate());
      }
      show();
    };
    const show = (): void => {
      controls!.show('pitch', PITCH_LABELS[pitch]!);
      controls!.show('drift', DRIFTS[drift]!.label);
      controls!.show('freeze', freeze ? 'on' : 'off', freeze);
      controls!.show('reverse', reverse ? 'on' : 'off', reverse);
      controls!.show('tape', tape !== null ? 'on' : 'off', tape !== null);
    };
    change = (id) => {
      if (id === 'pitch') pitch = (pitch + 1) % PITCHES.length;
      else if (id === 'drift') drift = (drift + 1) % DRIFTS.length;
      else if (id === 'freeze') freeze = !freeze;
      else if (id === 'reverse') {
        reverse = !reverse;
        engine.setReverse(reverse);
      } else return setTape(tape === null);
      show();
      steerAll();
    };

    frame = (dt) => {
      for (const s of scanners) {
        if (!s.down) continue;
        advance(s, dt);
        lastPos = s.pos;
      }
      scene.tape = tape;
      if (tape !== null) {
        tape += dt;
        if (tape >= duration - 0.05) setTape(false);
      }
    };

    attachPointers(stage, ac.signal, {
      down(i, x, y) {
        const unlocked = live.unlock();
        root.focus({ preventScroll: true });
        controls!.dismissHint();
        clearTimeout(timers[i]);
        scanners[i]!.down = true;
        steer(i, x, y);
        void unlocked.then(() => {
          if (!done && scanners[i]!.down) engine.press(i, Tone.immediate());
        });
      },
      move: (i, x, y) => scanners[i]!.down && steer(i, x, y),
      up(i) {
        if (!scanners[i]!.down) return;
        scanners[i]!.down = false;
        engine.lift(i, Tone.immediate());
        timers[i] = setTimeout(() => engine.park(i, Tone.immediate()), PARK_MS);
      },
    });
    root.addEventListener(
      'keydown',
      (e) => {
        const id = e.ctrlKey || e.metaKey || e.altKey ? null : settingForKey(e.key);
        if (id) change(id);
      },
      { signal: ac.signal },
    );
    show();
  } catch (err) {
    cleanup();
    throw err;
  }
  return cleanup;
};

export default mount;
