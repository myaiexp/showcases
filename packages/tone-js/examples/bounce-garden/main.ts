// Bounce Garden: balls that play the ledges you draw; a silent scripted garden in cards
import * as Tone from 'tone';
import type { Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { bands, liveEars } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { BPM_RANGE, DEFAULT_BPM, DROP_ORDER, GARDEN, SCALES, dropPlan } from './data.ts';
import { build, type Engine, type Kind } from './engine.ts';
import { attachDraw } from './input.ts';
import { CARD_SECONDS, cardSim, perform, voiceOf } from './perform.ts';
import { midiToHz, noteForLength, noteName } from './scale.ts';
import { Sim, type Impact } from './sim.ts';
import { buildBar } from './ui.ts';
import { View, type Draft } from './view.ts';
import './style.css';

const BANDS = 32;
const IDLE_GAP = 0.62;

const mount: Mount = (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'bg-root';
  const stage = document.createElement('div');
  stage.className = 'bg-stage';
  root.append(stage);
  el.append(root);
  const fit = fitCanvas(stage, { maxDpr: preview ? 1.5 : 2 });
  const view = new View(fit);
  const sim = new Sim();
  // The world is 1 wide and `h / w` tall, so balls and rings are round at every aspect.
  const aspect = (): number => (fit.w > 0 && fit.h > 0 ? fit.h / fit.w : 9 / 16);
  sim.setAspect(aspect());
  sim.setLedges(GARDEN);
  const spectrum = new Float32Array(BANDS);
  const abort = new AbortController();

  let disposed = false;
  let raf = 0;
  let last = performance.now();
  let clock = 0;
  let idleNext = 0.3;
  let idleN = 0;
  let draft: Draft | null = null;
  // What the frame loop does with time: set by the card or live path once they are ready.
  let tick: (dt: number) => Impact[] = (dt) => {
    // Idle, silent: the garden drops a ball every beat or so while sound is still being made ready.
    clock += dt;
    if (clock >= idleNext) {
      const d = DROP_ORDER[idleN++ % DROP_ORDER.length]!;
      sim.drop(d);
      view.release(d);
      idleNext += IDLE_GAP;
    }
    return sim.advanceTo(clock);
  };
  let hear: (() => Float32Array) | null = null;
  let onImpact: (i: Impact) => void = () => undefined;

  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!preview && fit.w > 0) sim.setAspect(aspect());
    for (const i of tick(dt)) {
      view.hit(i.ledge, i.x, i.y, voiceOf(i).vel, i.dropper);
      onImpact(i);
    }
    spectrum.set(hear ? hear() : spectrum.fill(0));
    view.draw(dt, { sim, bands: spectrum, draft, time: now / 1000 });
  };
  raf = requestAnimationFrame(frame);

  let teardown: () => void = () => undefined;
  const cleanup = (): void => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    abort.abort();
    teardown();
    fit.dispose();
    root.remove();
  };
  signal.addEventListener('abort', cleanup, { once: true });
  if (signal.aborted) cleanup();

  if (preview) {
    let cardAspect = 9 / 16;
    const runCard = async (): Promise<void> => {
      const replay = await renderPreview({
        seconds: CARD_SECONDS,
        signal,
        build,
        perform: (engine) => perform(engine, (cardAspect = aspect())),
      });
      if (!replay || disposed) return;
      const plan = dropPlan(DEFAULT_BPM, CARD_SECONDS - 2.4);
      let loops = replay.loops;
      let next = 0;
      cardSim(sim, cardAspect);
      view.reset();
      tick = () => {
        const t = replay.tick();
        if (replay.loops !== loops) {
          loops = replay.loops;
          cardSim(sim, cardAspect);
          view.reset();
          next = 0;
        }
        while (next < plan.length && plan[next]!.t <= t) view.release(plan[next++]!.dropper);
        return sim.advanceTo(t);
      };
      hear = () => bands(replay.ears, BANDS, 60, 8000, spectrum);
    };
    runCard().catch(cleanup);
    return cleanup;
  }

  // Full view: the garden idles silently until a first gesture unlocks audio.
  root.tabIndex = 0;
  const hint = document.createElement('div');
  hint.className = 'bg-hint';
  hint.textContent = 'Tuning the garden…';
  stage.append(hint);
  let scale = 0;
  let bpm = DEFAULT_BPM;
  let awake = false;
  let playing = false;
  let engine: Engine | null = null;
  let live: Awaited<ReturnType<typeof openLive>> = null;
  let hintTimer = 0;
  const say = (text: string, fade = 0): void => {
    hint.textContent = text;
    hint.classList.remove('bg-gone');
    clearTimeout(hintTimer);
    if (fade) hintTimer = window.setTimeout(() => hint.classList.add('bg-gone'), fade);
  };

  const setPlaying = (on: boolean): void => {
    playing = on;
    engine?.run(on);
    bar.setPlaying(on);
  };
  const wake = (): void => {
    if (awake || !live || !engine) return;
    awake = true; // claimed now, so a second gesture before the context runs does not unlock twice
    void live.unlock().then(() => {
      if (disposed) return;
      sim.reset();
      view.reset();
      clock = 0;
      setPlaying(true);
      say('Drag to draw a ledge. Tap one to remove it.', 5000);
    });
  };
  const toggle = (): void => (awake ? setPlaying(!playing) : wake());
  const setScale = (i: number): void => {
    scale = (i + SCALES.length) % SCALES.length;
    bar.setScale(scale);
  };
  const setBpm = (v: number): void => {
    bpm = Math.min(BPM_RANGE[1], Math.max(BPM_RANGE[0], v));
    bar.setBpm(bpm);
    engine?.setTempo(bpm);
  };
  const bar = buildBar(
    {
      onPlay: toggle,
      onTempo: setBpm,
      onScale: setScale,
      onGarden: () => {
        sim.setLedges(GARDEN);
        wake();
      },
      onClear: () => {
        sim.ledges = [];
      },
    },
    abort.signal,
  );
  root.append(bar.el);
  attachDraw(stage, {
    sim,
    label: (len) => noteName(noteForLength(len, scale)),
    onDraft: (d) => (draft = d),
    onGesture: wake,
    onAdd: () => hint.classList.add('bg-gone'),
    onRemove: (id) => sim.removeLedge(id),
  }, abort.signal);
  root.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') toggle();
    else if (k === 'c') sim.ledges = [];
    else if (k === 'g') sim.setLedges(GARDEN);
    else if (k >= '1' && k <= String(SCALES.length)) setScale(Number(k) - 1);
    else if (k === 'arrowright') setBpm(bpm + 4);
    else if (k === 'arrowleft') setBpm(bpm - 4);
    else return;
    e.preventDefault();
  }, { signal: abort.signal });
  stage.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: abort.signal });
  bar.setScale(0);

  const runLive = async (): Promise<void> => {
    const lv = await openLive(signal);
    if (!lv) return;
    if (disposed) {
      lv.dispose();
      return;
    }
    live = lv;
    teardown = () => lv.dispose();
    const eng = await build();
    // Ears are made here, after the engine; both are disposed by teardown, in reverse.
    const ears = liveEars(eng.out);
    teardown = () => {
      clearTimeout(hintTimer);
      eng.run(false);
      eng.onDrop = null;
      ears.dispose();
      eng.dispose();
      lv.dispose();
    };
    if (disposed) {
      teardown();
      return;
    }
    engine = eng;
    eng.setTempo(bpm);
    hear = () => bands(ears, BANDS, 60, 8000, spectrum);
    eng.onDrop = (d, time) =>
      lv.show(time, () => {
        if (!playing) return;
        sim.drop(d);
        view.release(d);
      });
    // Live, the sim runs on the view's clock; audio starts only once awake.
    const idle = tick;
    tick = (dt) => {
      if (!awake) return idle(dt);
      clock += dt;
      return sim.advanceTo(clock);
    };
    // Paused, balls in flight keep falling but make no sound.
    onImpact = (i) => {
      if (!playing) return;
      const { vel, pan } = voiceOf(i);
      eng.hit(Tone.immediate(), i.dropper as Kind, midiToHz(noteForLength(i.len, scale)), vel, pan);
    };
    say('Touch the garden to wake it');
  };
  runLive().catch(cleanup);

  return cleanup;
};

export default mount;
