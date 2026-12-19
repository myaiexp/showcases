// Storm Jar: a dial-driven storm over a night meadow in a glass jar; the card replays a silent render
import * as Tone from 'tone';
import type { Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { build, type Engine } from './engine.ts';
import { perform } from './perform.ts';
import { createUi, STEP } from './ui.ts';
import { createView } from './view.ts';
import { CARD_SECONDS, cardIntensity, clamp01 } from './weather.ts';
import './style.css';

const silent: Ears = {
  sampleRate: 22050,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(512).fill(-Infinity),
  level: () => 0,
};

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'sj-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'sj-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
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
  view.setIntensity(preview ? cardIntensity(0) : 0.35);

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
        perform: (e, show) => perform(e, show, view),
      });
      if (!replay || done) return cleanup;
      ears = replay.ears;
      view.setExternal(true);
      let loops = 0;
      frame = () => {
        const t = replay.tick();
        if (replay.loops !== loops) {
          loops = replay.loops;
          view.reset();
        }
        view.setIntensity(cardIntensity(t));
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
    const transport = Tone.getTransport();
    disposers.unshift(() => {
      transport.stop();
      transport.cancel(0);
    });

    let level = 0.35;
    let awake = false;
    const ui = createUi(root, ac.signal, {
      set: (i) => setLevel(i),
      wake: () => wake(),
      strike: () => throwAt(0.1 + 0.8 * Math.random(), 0.12 + 0.55 * Math.random()),
      value: () => level,
    });

    function setLevel(i: number): void {
      level = clamp01(i);
      view.setIntensity(level);
      ui.show(level);
      engine.setIntensity(level, Tone.immediate());
      engine.setOdds(level);
    }
    /** First gesture: unlock inside the handler, then start the Transport once the context runs. */
    function wake(): void {
      ui.dismissHint();
      void live!.unlock().then(() => {
        if (awake || done) return;
        awake = true;
        view.setExternal(true);
        transport.start();
      });
    }
    function throwAt(x: number, y: number): void {
      view.strike(x, y);
      engine.thunder(Tone.immediate(), y);
    }

    engine.listen({
      drop: (time, x) => live.show(time, () => view.drop(x)),
      strike: (time, x, y) => live.show(time, () => view.strike(x, y)),
    });
    engine.run(true);
    setLevel(level);

    // Drag the sky for the weather; a tap throws lightning where it lands.
    let press: { id: number; x: number; y: number; level: number; drag: boolean } | null = null;
    const opts = { signal: ac.signal };
    stage.addEventListener('pointerdown', (e) => {
      if (press || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      wake();
      root.focus({ preventScroll: true });
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, level, drag: false };
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that already ended cannot be captured.
      }
    }, opts);
    stage.addEventListener('pointermove', (e) => {
      if (!press || e.pointerId !== press.id) return;
      const dy = press.y - e.clientY;
      if (!press.drag && Math.hypot(dy, press.x - e.clientX) > 10) press.drag = true;
      if (press.drag) setLevel(press.level + dy / Math.max(120, fit.h * 0.6));
    }, opts);
    stage.addEventListener('pointerup', (e) => {
      if (!press || e.pointerId !== press.id) return;
      const wasDrag = press.drag;
      press = null;
      if (wasDrag) return;
      const r = stage.getBoundingClientRect();
      const p = view.skyAt(e.clientX - r.left, e.clientY - r.top);
      throwAt(p.x, p.y);
    }, opts);
    for (const t of ['pointercancel', 'lostpointercapture'] as const) stage.addEventListener(t, () => void (press = null), opts);

    root.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const up = e.key === 'ArrowUp' || e.key === 'ArrowRight';
      const down = e.key === 'ArrowDown' || e.key === 'ArrowLeft';
      if (up || down) {
        e.preventDefault();
        wake();
        setLevel(level + (up ? STEP : -STEP));
      } else if (e.repeat) {
        if (e.key.toLowerCase() === 'l' || e.key === ' ' || e.key === 'Enter') e.preventDefault();
      } else if (e.key.toLowerCase() === 'l' || ((e.key === ' ' || e.key === 'Enter') && !(e.target instanceof HTMLButtonElement))) {
        e.preventDefault();
        wake();
        ui.show(level);
        throwAt(0.1 + 0.8 * Math.random(), 0.12 + 0.55 * Math.random());
      }
    }, opts);
  } catch (err) {
    cleanup();
    throw err;
  }
  return cleanup;
};

export default mount;
