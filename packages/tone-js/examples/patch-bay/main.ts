// Patch Bay: a small modular synth with drag-and-drop cables; a silent replay in cards, playable live
import * as Tone from 'tone';
import type { Cleanup, Mount, MountContext } from '@/types.ts';
import { fitCanvas } from '../../shared/canvas.ts';
import { liveEars, type Ears } from '../../shared/ears.ts';
import { openLive } from '../../shared/live.ts';
import { renderPreview } from '../../shared/replay.ts';
import { CARD_SECONDS, PRESETS, patchOfPreset } from './data.ts';
import { build, TAP_SIZE, type Engine } from './engine.ts';
import { defaultKnobs, moduleDef, MODULE_IDS } from './modules.ts';
import { cablesAt, jackOf, withCable, withoutCable, type Cable, type Patch } from './patch.ts';
import { perform } from './perform.ts';
import { attachPlaying } from './playing.ts';
import { createScopes } from './scopes.ts';
import { buildRack, type Hooks } from './ui.ts';
import { createCableView, type CableDraw } from './view.ts';
import { attachWiring } from './wiring.ts';
import './style.css';
import './panel.css';

const PER_FRAME = 3; // scopes redrawn each frame, round-robin, so a phone keeps its frame rate

const seedOf = (c: Cable): number => [...c.from, ...c.to].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 13;

const run = async (el: HTMLElement, { preview, signal }: MountContext, fail: { cleanup?: Cleanup }): Promise<Cleanup> => {
  const preset = PRESETS[0]!;
  const ac = new AbortController();
  // The hooks reach the live session once it exists; a card never calls them.
  const session: Partial<Hooks> = {};
  const hooks: Hooks = {
    knob: (k, v) => session.knob?.(k, v),
    preset: (i) => session.preset?.(i),
    clear: () => session.clear?.(),
    octave: (d) => session.octave?.(d),
  };
  const ui = buildRack(el, preview, PRESETS, hooks);
  const fit = fitCanvas(ui.rack, { maxDpr: preview ? 1.5 : 2 });
  fit.canvas.className = 'pb-cables';
  const cables = createCableView(fit);
  const scopes = createScopes(ui.scopes);

  let patch: Patch = patchOfPreset(preset);
  let positions = ui.measure();
  let dirty = 12; // frames of re-measuring: webfonts and the grid settle after mount
  const level: Record<string, number> = {};
  let ears: (Ears & { dispose?(): void }) | null = null;
  let engine: Engine | null = null;
  let tick: (t: number) => void = () => {};
  let wiring: ReturnType<typeof attachWiring> | null = null;
  let live: Awaited<ReturnType<typeof openLive>> = null;
  const buf = new Float32Array(TAP_SIZE);
  // The card's replay is quiet (trimmed levels): the Out scope shows it scaled up to fill the trace.
  const boosted = new Float32Array(TAP_SIZE);
  let boost = 1;
  const lift = (w: Float32Array): Float32Array => {
    const n = Math.min(w.length, boosted.length);
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(w[i]!));
    boost += (Math.min(12, 0.45 / Math.max(peak, 0.02)) - boost) * 0.1;
    for (let i = 0; i < n; i++) boosted[i] = w[i]! * boost;
    return boosted.subarray(0, n);
  };
  let rr = 0;
  let raf = 0;
  let closed = false;

  const refreshJacks = (): void => {
    for (const [id, b] of ui.jacks) b.classList.toggle('pb-used', cablesAt(patch, id).length > 0);
    ui.setCount(patch.length);
  };
  const markDirty = (): void => void (dirty = Math.max(dirty, 1));
  const ro = new ResizeObserver(markDirty);
  ro.observe(ui.rack);
  ro.observe(ui.root);
  fit.onResize(markDirty);

  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    if (dirty > 0) {
      dirty--;
      scopes.resize(Math.min(window.devicePixelRatio || 1, 2));
      positions = ui.measure();
    }
    tick(t);
    wiring?.tick();
    for (const id of MODULE_IDS) level[id] = (level[id] ?? 0) * 0.93;
    for (let n = 0; n < PER_FRAME; n++) {
      const id = MODULE_IDS[rr++ % MODULE_IDS.length]!;
      let data: Float32Array | null = null;
      if (ears && (preview || live?.unlocked)) {
        if (id === 'out') data = preview ? lift(ears.waveform()) : ears.waveform();
        else if (!preview && engine?.tap(id, buf)) data = buf;
      }
      level[id] = Math.max(level[id]!, scopes.draw(id, data, t));
    }
    const draws: CableDraw[] = [];
    for (const c of patch) {
      const a = positions.get(c.from);
      const b = positions.get(c.to);
      if (!a || !b) continue;
      const m = moduleDef(jackOf(c.from)!.module);
      draws.push({ a, b, color: m.color, seed: seedOf(c), level: preview ? Math.min(1, (level.out ?? 0) * 1.6) : level[m.id] ?? 0 });
    }
    cables.draw(t, draws, wiring?.pull() ?? null);
  };

  const cleanup: Cleanup = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    ac.abort();
    wiring?.release();
    ro.disconnect();
    ears?.dispose?.();
    engine?.dispose();
    live?.dispose();
    fit.dispose();
    ui.root.remove();
  };
  fail.cleanup = cleanup;
  signal.addEventListener('abort', cleanup, { once: true });
  refreshJacks();
  ui.setPreset(0);
  for (const [k, v] of Object.entries({ ...defaultKnobs(), ...preset.knobs })) ui.setKnob(k, v);
  raf = requestAnimationFrame(frame);

  if (preview) {
    // Card: the preset's score rendered offline, replayed silently with the keys lit in step.
    const held = new Set<number>();
    const replay = await renderPreview({
      seconds: CARD_SECONDS,
      channels: 1,
      signal,
      build: () => build(false),
      perform: (e, show) =>
        perform(e, show, preset, {
          press: (k) => (held.add(k), ui.setPressed(held)),
          lift: (k) => (held.delete(k), ui.setPressed(held)),
        }),
    });
    if (!replay || closed) return cleanup;
    ears = replay.ears;
    let loops = 0;
    tick = () => {
      replay.tick();
      level.out = Math.min(1, replay.ears.level() * 4);
      if (replay.loops !== loops) {
        loops = replay.loops;
        held.clear();
        ui.setPressed(held);
      }
    };
    return cleanup;
  }

  // ---- full view -----------------------------------------------------------------------------
  const opened = await openLive(signal);
  if (closed) {
    opened?.dispose(); // cleanup ran while openLive was resolving, before `live` was set
    return cleanup;
  }
  live = opened;
  if (!live) return cleanup;
  const lv = live;
  const eng = (engine = build(true));
  if (closed) return cleanup;
  const liveEar = liveEars(eng.out);
  ears = liveEar;

  let octave = 0;
  let base = preset.base;
  const midi = (key: number): number => base + octave * 12 + key;

  const setPatch = (next: Patch): void => {
    patch = next;
    eng.setPatch(patch);
    refreshJacks();
  };
  const knob = (k: string, v: number | string, ramp = 0.03): void => {
    eng.knob(k, v, ramp);
  };
  session.knob = (k, v) => knob(k, v);
  session.preset = (i) => {
    const p = PRESETS[i]!;
    base = p.base;
    octave = 0;
    ui.setOctave(0);
    for (const [k, v] of Object.entries({ ...defaultKnobs(), ...p.knobs })) {
      knob(k, v);
      ui.setKnob(k, v);
    }
    scopes.clear();
    setPatch(patchOfPreset(p));
    ui.setPreset(i);
  };
  session.clear = () => {
    setPatch([]);
    ui.setPreset(-1);
  };
  session.octave = (d) => {
    octave = Math.max(-2, Math.min(2, octave + d));
    ui.setOctave(octave);
  };

  eng.setPatch(patch);
  for (const [k, v] of Object.entries({ ...defaultKnobs(), ...preset.knobs })) eng.knob(k, v);
  ui.setOctave(0);
  ui.setCount(patch.length);

  const unlock = (): void => void lv.unlock();
  ui.root.addEventListener('pointerdown', unlock, { capture: true, signal: ac.signal });

  const play = attachPlaying({
    strip: ui.strip,
    root: ui.root,
    signal: ac.signal,
    touch: unlock,
    pressed: () => {
      ui.setPressed(play.fingers.pressed);
      if (play.fingers.pressed.size) ui.fadePrompt();
    },
    voice(v) {
      if (v.pitch === undefined && !v.gate) return;
      if (!lv.unlocked) {
        // Notes before the context runs are lost: sound whatever is still held once it does.
        void lv.unlock().then(() => {
          const k = play.fingers.last;
          if (closed || k === undefined) return;
          const at = Tone.immediate();
          eng.pitch(midi(k), at);
          eng.gate(true, at);
        });
        return;
      }
      const at = Tone.immediate();
      if (v.pitch !== undefined) eng.pitch(midi(v.pitch), at, v.gate === 'on' ? 0 : 0.03);
      if (v.gate) eng.gate(v.gate === 'on', at);
    },
  });

  wiring = attachWiring({
    rack: ui.rack,
    scroller: ui.scroller,
    jacks: ui.jacks,
    signal: ac.signal,
    patch: () => patch,
    positions: () => positions,
    time: () => performance.now() / 1000,
    seed: seedOf,
    connect: (c) => {
      setPatch(withCable(patch, c));
      ui.setPreset(-1);
    },
    remove: (c) => {
      setPatch(withoutCable(patch, c));
      ui.setPreset(-1);
    },
    touch: unlock,
  });
  tick = () => {
    if (!lv.unlocked) return;
    level.out = Math.max(level.out ?? 0, Math.min(1, liveEar.level() * 3));
  };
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
