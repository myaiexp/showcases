// Groovebox: a six-track drum machine and acid bass; a silent replay in cards, playable live
import * as Tone from 'tone';
import type { Cleanup, Mount } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { bands, liveEars } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { MACROS, TRACKS, type MacroId } from './data.ts';
import { build, type Engine } from './engine.ts';
import { wireInput, type Actions } from './input.ts';
import { createSong, isBass, jumpSlot, layoutFor, queueSlot, setDegree, toggleStep, type Song } from './pattern.ts';
import { CARD_SECONDS, CARD_TEMPO, perform } from './perform.ts';
import { drive, type StepView } from './play.ts';
import { buildPanel, type Mix } from './ui.ts';
import { createView } from './view.ts';
import './style.css';

const mount: Mount = async (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = 'gb-root';
  root.tabIndex = preview ? -1 : 0;
  el.append(root);
  const panel = buildPanel(root, preview);
  const fit = fitCanvas(root, { maxDpr: preview ? 1.5 : 2 });
  root.prepend(fit.canvas);
  const view = createView(fit);
  const song = createSong();
  const mix: Mix[] = TRACKS.map((t) => ({ vol: t.vol, mute: false, solo: false }));
  const knobs = new Map<MacroId, number>(MACROS.map((m) => [m.id, m.start]));
  let sel = 0;
  let shownSlot = -1;
  let shownQueued: number | null = null;
  let playing = false;
  let raf = 0;
  let closed = false;
  const ctl = new AbortController();

  // Reads the panel's geometry again after any size or layout change.
  const layout = () => {
    panel.setLayout(preview ? 'card' : layoutFor(root.clientWidth));
    const r = panel.rects();
    view.geometry(r.area, r.rows);
  };
  const repaint = () => panel.paint(song, sel);
  const knobText = (id: MacroId) => MACROS.find((m) => m.id === id)!.fmt(knobs.get(id)!);
  if (preview) knobs.set('tempo', CARD_TEMPO);
  for (const m of MACROS) panel.setKnob(m.id, knobs.get(m.id)!, knobText(m.id));
  panel.paintMix(mix, sel);
  repaint();
  layout();
  // The layout switch waits a frame: changing the DOM inside the observer callback loops it.
  let layoutRaf = 0;
  fit.onResize(() => {
    cancelAnimationFrame(layoutRaf);
    layoutRaf = requestAnimationFrame(layout);
  });

  // What the heard steps do to the picture: lit column, row glows, pattern change.
  const stepView: StepView = {
    step(step, hits, slot, queued) {
      // A step still due after Stop would relight the playhead.
      if (live && !playing) return;
      if (slot !== shownSlot || queued !== shownQueued) {
        shownSlot = slot;
        shownQueued = queued;
        panel.paint({ ...song, slot, queued }, sel);
      }
      panel.setStep(step);
      for (const t of hits) view.flash(t);
    },
  };

  let engine: Engine | null = null;
  let ears: ReturnType<typeof liveEars> | null = null;
  let live: Awaited<ReturnType<typeof openLive>> = null;
  let tick = (): void => {};
  const bandBuf = new Float32Array(32);
  let last = performance.now();
  const frame = (nowMs: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (nowMs - last) / 1000);
    last = nowMs;
    tick();
    view.draw(nowMs / 1000, dt, ears ? bands(ears, 32, 40, 12000, bandBuf) : null);
  };
  raf = requestAnimationFrame(frame);

  const cleanup: Cleanup = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(layoutRaf);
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

  if (preview) {
    // Card: patterns A then B rendered offline, replayed silently with the picture in step.
    let replay;
    try {
      replay = await renderPreview({
        seconds: CARD_SECONDS,
        signal,
        build,
        perform: (e, show) => perform(e, show, createSong(), stepView),
      });
    } catch {
      return cleanup;
    }
    if (!replay || closed) return cleanup;
    const r = replay;
    let loops = 0;
    ears = Object.assign(r.ears, { dispose() {} });
    tick = () => {
      r.tick();
      if (r.loops !== loops) {
        loops = r.loops;
        view.reset();
      }
    };
    return cleanup;
  }

  live = await openLive(signal);
  if (!live || closed) return cleanup;
  const lv = live;
  const eng = (engine = await build());
  if (closed) {
    eng.dispose();
    engine = null;
    return cleanup;
  }
  ears = liveEars(eng.out);
  drive(eng, song, lv.show, stepView);
  for (const m of MACROS) eng.macro(m.id, m.start, { ramp: 0.01 });
  TRACKS.forEach((_, i) => eng.strip(i, { vol: mix[i]!.vol }));

  const applyMix = () => {
    mix.forEach((m, i) => eng.strip(i, { vol: m.vol, mute: m.mute, solo: m.solo }));
    panel.paintMix(mix, sel);
  };
  // One voice per track can sound at a time: two touches in one render quantum would share a time.
  const lastHit: number[] = TRACKS.map(() => -1);
  const audition = (t: number, vel: number, degree: number) => {
    const time = Math.max(Tone.immediate(), lastHit[t]! + 0.005);
    lastHit[t] = time;
    eng.hit(t, time, vel, degree);
  };
  const stop = () => {
    playing = false;
    eng.stop();
    if (song.queued !== null) jumpSlot(song, song.queued);
    panel.setPlaying(false);
    panel.setStep(-1);
    repaint();
  };
  const actions: Actions = {
    unlock: () => {
      if (!lv.unlocked) void lv.unlock();
    },
    togglePlay: () => {
      if (playing) return stop();
      playing = true;
      panel.setPlaying(true);
      void lv.unlock().then(() => playing && eng.start());
    },
    slot: (i) => {
      if (playing) queueSlot(song, i);
      else jumpSlot(song, i);
      shownSlot = song.slot;
      shownQueued = song.queued;
      repaint();
    },
    select: (t) => {
      sel = t;
      repaint();
      panel.paintMix(mix, sel);
    },
    isOn: (t, s) => song.patterns[song.slot]!.rows[t]![s]!,
    toggleStep: (t, s) => {
      const p = song.patterns[song.slot]!;
      const on = toggleStep(p, t, s);
      repaint();
      // Hearing a step as it is placed; while playing the Sequence plays it soon enough.
      if (on && !playing && lv.unlocked) audition(t, 0.9, isBass(t) ? p.degrees[s]! : 0);
    },
    degree: (s) => song.patterns[song.slot]!.degrees[s]!,
    setDegree: (s, d) => {
      const p = song.patterns[song.slot]!;
      const before = p.degrees[s]!;
      if (setDegree(p, s, d) === before) return;
      repaint();
      if (!playing && lv.unlocked) audition(5, 0.9, p.degrees[s]!);
    },
    toggleMix: (t, what) => {
      mix[t]![what] = !mix[t]![what];
      applyMix();
    },
    setVol: (t, db) => {
      mix[t]!.vol = db;
      applyMix();
    },
    macro: (id, n) => {
      knobs.set(id, n);
      eng.macro(id, n);
      panel.setKnob(id, n, knobText(id));
    },
    selected: () => sel,
  };
  wireInput(root, actions, ctl.signal);
  return cleanup;
};

export default mount;
