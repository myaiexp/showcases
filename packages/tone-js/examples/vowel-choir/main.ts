// Vowel Choir: a vowel chart steers three formant filters under sung chords; silent replay in cards
import * as Tone from 'tone';
import type { Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { CHORDS } from './data.ts';
import { build, type Engine } from './engine.ts';
import { autoPuck } from './formants.ts';
import { panes } from './layout.ts';
import { CARD_SECONDS, perform, startAuto, type Auto, type AutoHooks } from './perform.ts';
import { createBar } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const silent: Ears = {
  sampleRate: 22050,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(512).fill(-Infinity),
  level: () => 0,
};

/** A tapped pad sings at least this long, so a tap is a note and not a click. */
const MIN_HOLD = 0.9;
const NUDGE = 0.05;

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'vc-root';
  if (!preview) root.tabIndex = 0;
  const stage = document.createElement('div');
  stage.className = 'vc-stage';
  root.append(stage);
  el.append(root);

  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const ac = new AbortController();
  let ears: Ears = silent;
  let raf = 0;
  let last = performance.now();
  let clock = 0;
  let frame: () => void = () => {};
  const loop = (now: number): void => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    frame();
    view.draw(dt, ears);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  let disposers: (() => void)[] = [];
  let auto: Auto | null = null;
  let done = false;
  const cleanup = (): void => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    ac.abort();
    auto?.stop();
    for (const d of disposers) d();
    disposers = [];
    view.dispose();
    fit.dispose();
    root.remove();
  };
  signal.addEventListener('abort', cleanup, { once: true });

  try {
    if (preview) {
      const hooks: AutoHooks = { chord: (p) => view.setChord(CHORDS[p]!.name), puck: (x, y) => view.setPuck(x, y) };
      const replay = await renderPreview({ seconds: CARD_SECONDS, signal, build, perform: (e, show) => perform(e, show, hooks) });
      if (!replay || done) return cleanup;
      ears = replay.ears;
      let loops = 0;
      frame = () => {
        replay.tick();
        if (replay.loops !== loops) {
          loops = replay.loops;
          view.reset();
        }
      };
      return cleanup;
    }

    // ---- full view ---------------------------------------------------------------------------
    const live = await openLive(signal);
    if (!live) return cleanup;
    const lv = live;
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
    disposers.unshift(() => {
      engine.transport.stop();
      engine.transport.cancel(0);
    });

    const hit = document.createElement('div');
    hit.className = 'vc-hit';
    stage.append(hit);
    const hitBox = { x: -1, y: -1, w: -1, h: -1 };

    let touched = false;
    let autoOn = false;
    let dragging = -1;
    let lastPad = 0;
    let puck = { x: 0.5, y: 0.5 };
    const sung = new Map<string, { pad: number; at: number }>();
    const lit = (): ReadonlySet<number> => new Set([...sung.values()].map((s) => s.pad));

    const bar = createBar(root, ac.signal, {
      pad(pad, down, src) {
        if (down) press(src, pad);
        else release(src);
      },
      auto: () => toggleAuto(),
    });

    /** The first gesture: unlocks audio, hides the hint and fixes the puck where it drifted to. */
    const touch = (): void => {
      void live.unlock();
      root.focus({ preventScroll: true });
      view.setHint(false);
      if (touched) return;
      touched = true;
      engine.puck(puck.x, puck.y, Tone.immediate(), 0.02);
    };
    const press = (src: string, pad: number): void => {
      touch();
      release(src);
      lastPad = pad;
      const at = Tone.immediate();
      engine.chordOn(pad, at);
      sung.set(src, { pad, at });
      view.setChord(CHORDS[pad]!.name);
      bar.setActive(lit());
    };
    function release(src: string): void {
      const s = sung.get(src);
      if (!s) return;
      sung.delete(src);
      engine.chordOff(s.pad, Math.max(Tone.immediate(), s.at + MIN_HOLD));
      bar.setActive(lit());
    }
    const moveTo = (x: number, y: number): void => {
      puck = { x, y };
      view.setPuck(x, y);
      if (touched) engine.puck(x, y, Tone.immediate(), 0.07);
    };

    const hooks: AutoHooks = {
      chord(pad) {
        view.setChord(CHORDS[pad]!.name);
        bar.setActive(new Set([pad]));
      },
      puck(x, y) {
        if (dragging < 0) {
          puck = { x, y };
          view.setPuck(x, y);
        }
      },
      hold: () => dragging >= 0,
    };
    function toggleAuto(): void {
      touch();
      autoOn = !autoOn;
      bar.setAuto(autoOn);
      if (autoOn) {
        // The Transport starts only once the context runs: notes before that are lost.
        void lv.unlock().then(() => {
          if (!autoOn || done || auto) return;
          auto = startAuto(engine, lv.show, hooks);
          engine.transport.start();
        });
      } else {
        auto?.stop();
        auto = null;
        engine.transport.stop();
        engine.transport.cancel(0);
        engine.releaseAll(Tone.immediate());
        bar.setActive(lit());
      }
    }

    // The puck is dragged on a transparent pad laid over the chart, so the other panes still scroll the page.
    const chartAt = (e: PointerEvent): { x: number; y: number } => {
      const r = stage.getBoundingClientRect();
      return view.toChart(e.clientX - r.left, e.clientY - r.top);
    };
    hit.addEventListener('pointerdown', (e) => {
      if (dragging >= 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      try {
        hit.setPointerCapture(e.pointerId);
      } catch {
        // A pointer that already ended cannot be captured.
      }
      dragging = e.pointerId;
      touch();
      const p = chartAt(e);
      moveTo(p.x, p.y);
      // Touching the chart with nothing singing makes the last chord sing under the finger.
      if (sung.size === 0 && !autoOn) press(`c${e.pointerId}`, lastPad);
    }, { signal: ac.signal });
    hit.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dragging) return;
      const p = chartAt(e);
      moveTo(p.x, p.y);
    }, { signal: ac.signal });
    const lift = (e: PointerEvent): void => {
      if (e.pointerId !== dragging) return;
      dragging = -1;
      release(`c${e.pointerId}`);
    };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) hit.addEventListener(t, lift, { signal: ac.signal });

    const held = new Set<string>();
    root.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= CHORDS.length) {
        e.preventDefault();
        if (!e.repeat) {
          held.add(e.key);
          press(`k${e.key}`, n - 1);
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) toggleAuto();
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        touch();
        const dx = e.key === 'ArrowLeft' ? -NUDGE : e.key === 'ArrowRight' ? NUDGE : 0;
        const dy = e.key === 'ArrowUp' ? -NUDGE : e.key === 'ArrowDown' ? NUDGE : 0;
        moveTo(Math.min(1, Math.max(0, puck.x + dx)), Math.min(1, Math.max(0, puck.y + dy)));
      }
    }, { signal: ac.signal });
    root.addEventListener('keyup', (e) => {
      if (held.delete(e.key)) release(`k${e.key}`);
    }, { signal: ac.signal });

    view.setHint(true);
    frame = () => {
      // Before the first touch the puck drifts through the vowels, so the scene is alive in silence.
      if (!touched) {
        const p = autoPuck(clock * 0.6);
        puck = p;
        view.setPuck(p.x, p.y);
      }
      const c = panes(fit.w, fit.h).chart;
      if (c.x !== hitBox.x || c.y !== hitBox.y || c.w !== hitBox.w || c.h !== hitBox.h) {
        Object.assign(hitBox, c);
        hit.style.cssText = `left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px`;
      }
    };
  } catch (err) {
    cleanup();
    throw err;
  }
  return cleanup;
};

export default mount;
