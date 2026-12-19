// Euclid Orbits: five Euclidean rings in polymeter; a silent replay in cards, playable live
import * as Tone from 'tone';
import type { Cleanup, Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { BARS, BPM_START, CARD_SECONDS, PRESET, RINGS } from './data.ts';
import { build, type Engine } from './engine.ts';
import { nudge, sameSpec, type RingSpec } from './euclid.ts';
import { wireInput } from './input.ts';
import { CARD_BAR, perform } from './perform.ts';
import { drive, type Hooks } from './play.ts';
import { createModel } from './state.ts';
import { buildPanel, type Panel } from './ui.ts';
import { createView, type Scene } from './view.ts';
import './style.css';

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'eo-root';
  root.tabIndex = preview ? -1 : 0;
  const stage = document.createElement('div');
  stage.className = 'eo-stage';
  const body = document.createElement('div');
  body.className = 'eo-body';
  body.append(stage);
  root.append(body);
  el.append(root);
  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = createView(fit);
  const model = createModel();
  const scene: Scene = { model, phase: 0, bar: 0, playing: preview, level: 0 };
  const ctl = new AbortController();

  let engine: Engine | null = null;
  let ears: ReturnType<typeof liveEars> | null = null;
  let live: Awaited<ReturnType<typeof openLive>> = null;
  let panel: Panel | null = null;
  let tick = (): void => {};
  let raf = 0;
  let closed = false;
  let level = 0;
  let tempoRaf = 0;
  let wantBpm = BPM_START;
  let last = performance.now();
  const frame = (nowMs: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (nowMs - last) / 1000);
    last = nowMs;
    tick();
    level += ((ears ? Math.min(1, ears.level() * 2.2) : 0) - level) * 0.25;
    scene.level = level;
    view.draw(dt, scene, nowMs / 1000);
  };
  raf = requestAnimationFrame(frame);

  const cleanup: Cleanup = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(tempoRaf);
    ctl.abort();
    if (engine) {
      engine.stop();
      Tone.getTransport().cancel(0);
    }
    ears?.dispose();
    engine?.dispose();
    live?.dispose();
    fit.dispose();
    root.remove();
  };
  signal.addEventListener('abort', cleanup, { once: true });

  try {
    if (preview) await mountCard();
    else await mountLive();
  } catch (e) {
    // A rejected render, unlock or build still frees everything the mount made.
    if (!signal.aborted) console.error(e);
    cleanup();
  }
  return cleanup;

  // Card: the preset rendered offline, replayed silently with the picture in step.
  async function mountCard(): Promise<void> {
    const hooks: Hooks = {
      hit: (ring) => view.flash(ring, performance.now()),
      swap: () => {},
      bar: () => {},
    };
    const replay = await renderPreview({
      seconds: CARD_SECONDS,
      signal,
      build: () => build(PRESET),
      perform: (e, show) => perform(e, show, hooks, (ring) => (model.sel = ring)),
    });
    if (!replay || closed) return;
    ears = Object.assign(replay.ears, { dispose() {} });
    let loops = 0;
    tick = () => {
      const t = replay.tick();
      if (replay.loops !== loops) {
        loops = replay.loops;
        view.reset();
        model.sel = 0;
      }
      scene.phase = (t / CARD_BAR) % 1;
      scene.bar = Math.floor(t / CARD_BAR);
    };
  }

  async function mountLive(): Promise<void> {
    live = await openLive(signal);
    if (!live || closed) return live?.dispose();
    const lv = live;
    const eng = (engine = await build(PRESET));
    if (closed) {
      // The mount was closed while the engine built: nothing else will free it.
      eng.dispose();
      engine = null;
      return lv.dispose();
    }
    ears = liveEars(eng.out);
    let barSec = 240 / BPM_START;
    let anchor = 0;
    let playing = false;
    const hooks: Hooks = {
      hit: (ring) => playing && view.flash(ring, performance.now()),
      swap: (ring) => {
        // The queued change has landed: the panel's "next bar" badge clears with it.
        model.heard[ring] = { ...model.desired[ring]! };
        panel?.paint(model);
      },
      bar: (bar) => {
        if (!playing) return;
        anchor = performance.now();
        scene.bar = bar % BARS;
      },
    };
    drive(eng, lv.show, hooks);
    tick = () => {
      scene.playing = playing;
      scene.phase = playing && anchor > 0 ? Math.min(0.999, (performance.now() - anchor) / 1000 / barSec) : 0;
    };

    const repaint = () => panel?.paint(model);
    const change = (ring: number, spec: RingSpec) => {
      model.desired[ring] = spec;
      if (!eng.setRing(ring, spec)) model.heard[ring] = { ...spec };
      repaint();
    };
    const stop = () => {
      playing = false;
      anchor = 0;
      eng.stop();
      // Queued edits were dropped with the Transport: every ring takes its latest setting now.
      model.desired.forEach((d, i) => !sameSpec(d, model.heard[i]!) && change(i, d));
      view.reset();
      panel?.setPlaying(false);
    };
    const play = () => {
      if (playing) return stop();
      playing = true;
      panel?.setPlaying(true);
      void lv.unlock().then(() => playing && eng.start());
    };
    const select = (ring: number) => {
      model.sel = ring;
      repaint();
    };
    const toggleMute = (ring: number) => {
      model.mute[ring] = !model.mute[ring];
      eng.setMute(ring, model.mute[ring]!);
      repaint();
    };
    const edit = (what: keyof RingSpec, d: number, ring = model.sel) => {
      const next = nudge(model.desired[ring]!, what, d);
      if (sameSpec(next, model.desired[ring]!)) return;
      change(ring, next);
      // Hearing an edit at once when the rings are still: one hit of the ring's voice.
      if (!playing && lv.unlocked) eng.audition(ring);
    };
    panel = buildPanel(
      body,
      {
        select,
        toggleMute,
        step: (what, d) => edit(what, d),
        play: () => {
          void lv.unlock();
          play();
        },
        tempo: (bpm) => {
          // One ramp per animation frame, however many input events a drag fires.
          barSec = 240 / bpm;
          wantBpm = bpm;
          tempoRaf ||= requestAnimationFrame(() => {
            tempoRaf = 0;
            eng.setTempo(wantBpm);
          });
        },
        swing: (v) => eng.setSwing(v),
      },
      ctl.signal,
      BPM_START,
    );
    repaint();
    panel.setPlaying(false);
    wireInput(
      root,
      fit.canvas,
      view,
      {
        unlock: () => void lv.unlock(),
        play,
        select,
        rotate: (ring, steps) => edit('rot', steps, ring),
        stepAngle: (ring) => (Math.PI * 2) / model.desired[ring]!.n,
        toggleMute,
        selected: () => model.sel,
        count: RINGS.length,
      },
      ctl.signal,
    );
  }
};

export default mount;
