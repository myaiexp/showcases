// Aurora Theremin: up to four fingers play pooled voices under a night sky of ribbons and curtains
import * as Tone from 'tone';
import type { Cleanup, Mount, MountContext } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { ECHOES, SNAPS, WAVES } from './data.ts';
import { build, VOICES, type Engine } from './engine.ts';
import { CARD_SECONDS, FINGERS, finger } from './gesture.ts';
import { attachPointers } from './input.ts';
import { brightnessAt, glideFor, guides, pitchAt, semisToHz, SPAN, type SnapName } from './pitch.ts';
import { CARD_SNAP, perform } from './perform.ts';
import { createControls, settingForKey, type Setting } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const silent: Ears = {
  sampleRate: 22050,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(512).fill(-Infinity),
  level: () => 0,
};

interface Held {
  x: number;
  y: number;
  hz: number;
}

const run = async (el: HTMLElement, { preview, signal }: MountContext, fail: { cleanup?: Cleanup }): Promise<Cleanup> => {
  const root = document.createElement('div');
  root.className = 'th-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'th-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const names = Array.from({ length: SPAN + 1 }, (_, s) => Tone.Frequency(semisToHz(s)).toNote());
  view.setGuides(guides(preview ? CARD_SNAP : 'pentatonic'), names);

  const ac = new AbortController();
  let ears: Ears = silent;
  let raf = 0;
  let last = performance.now();
  let frame: () => void = () => {};
  const loop = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame();
    view.draw(dt, ears);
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
  fail.cleanup = cleanup;
  signal.addEventListener('abort', cleanup, { once: true });

  if (preview) {
    const replay = await renderPreview({
      seconds: CARD_SECONDS,
      signal,
      build,
      perform: (e) => perform(e),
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
      for (let i = 0; i < FINGERS; i++) {
        const f = finger(i, t);
        if (f.down) view.pin(i, f.x, f.y, pitchAt(f.x, CARD_SNAP).semis);
        else view.lift(i);
      }
    };
    return cleanup;
  }

  // ---- full view ---------------------------------------------------------------------------
  const live = await openLive(signal);
  if (!live) return cleanup;
  disposers.push(() => live.dispose());
  const engine: Engine = await build();
  disposers.unshift(() => engine.dispose());
  if (done || signal.aborted) return cleanup;
  const liveEar = liveEars(engine.out);
  ears = liveEar;
  disposers.unshift(() => liveEar.dispose());

  let snap = 1;
  let wave = 1;
  let echo = 1;
  const snapName = (): SnapName => SNAPS[snap]!.id;
  const held: (Held | null)[] = Array.from({ length: VOICES }, () => null);
  // Fingers down while the context is still suspended: their voices start once it runs.
  const pending = new Set<number>();

  const controls = createControls(root, ac.signal, (id) => change(id));
  const apply = (): void => {
    controls.show('snap', SNAPS[snap]!.label);
    controls.show('wave', WAVES[wave]!.label);
    controls.show('echo', ECHOES[echo]!.label);
    engine.setWave(WAVES[wave]!.id);
    engine.setEcho(echo);
    view.setGuides(guides(snapName()), names);
    // Fingers already down slide to the nearest note of the new scale.
    held.forEach((h, i) => h && steer(i, h.x, h.y, true));
  };
  const change = (id: Setting): void => {
    if (id === 'snap') snap = (snap + 1) % SNAPS.length;
    else if (id === 'wave') wave = (wave + 1) % WAVES.length;
    else echo = (echo + 1) % ECHOES.length;
    apply();
  };

  /** Moves voice `i` to (x, y); skips the audio call when nothing audible changed. */
  const steer = (i: number, x: number, y: number, force = false): void => {
    const p = pitchAt(x, snapName());
    const h = held[i]!;
    view.pin(i, x, y, p.semis);
    if (pending.has(i)) {
      held[i] = { x, y, hz: p.hz };
      return;
    }
    if (!force && Math.abs(Math.log2(p.hz / h.hz)) < 0.0004 && Math.abs(y - h.y) < 0.004) {
      h.x = x;
      return;
    }
    held[i] = { x, y, hz: p.hz };
    engine.glide(i, p.hz, brightnessAt(y), Tone.immediate(), glideFor(snapName()));
  };

  attachPointers(stage, ac.signal, {
    down(i, x, y) {
      root.focus({ preventScroll: true });
      controls.dismissHint();
      const p = pitchAt(x, snapName());
      held[i] = { x, y, hz: p.hz };
      view.pin(i, x, y, p.semis);
      if (live.unlocked) {
        void live.unlock();
        engine.attack(i, p.hz, brightnessAt(y), Tone.immediate());
        return;
      }
      pending.add(i);
      live.unlock().then(
        () => {
          const h = held[i];
          if (done || !pending.delete(i) || !h) return;
          engine.attack(i, h.hz, brightnessAt(h.y), Tone.immediate());
        },
        () => void pending.delete(i),
      );
    },
    move: (i, x, y) => held[i] && steer(i, x, y),
    up(i) {
      if (!held[i]) return;
      held[i] = null;
      if (pending.delete(i)) {
        view.lift(i);
        return;
      }
      engine.release(i, Tone.immediate());
      view.lift(i);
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
  apply();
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
