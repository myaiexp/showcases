// Euclid Orbits engine: five voices, a Sequence per ring that is swapped at the bar line, the master chain
import * as Tone from 'tone';
import { BPM_START, bassNote, bellNote, RINGS } from './data.ts';
import { ordinals, ringPattern, type RingSpec } from './euclid.ts';

/** What a Sequence event carries: its step, which pulse of the bar it is, and the ring's step count. */
interface StepValue {
  step: number;
  ord: number;
  n: number;
}

interface Slot {
  seq: Tone.Sequence<StepValue | null>;
  /** Transport tick at which this sequence stops sounding (a swap is queued), or Infinity. */
  until: number;
  /** The Transport event that makes the swap, while one is queued. */
  swapId: number | null;
}

export interface Engine {
  /** The master Limiter: tap it for ears. */
  readonly out: Tone.Limiter;
  /** Called with each ring's heard step, at its audio time. */
  onStep: ((ring: number, time: number, step: number) => void) | null;
  /** Called at each bar line with its audio time and number. */
  onBar: ((time: number, bar: number) => void) | null;
  /** Called when a queued ring change takes over at the bar line. */
  onSwap: ((ring: number, time: number) => void) | null;
  /** Gives a ring a new rhythm: at the next bar while playing (returns true), at once otherwise. */
  setRing(ring: number, spec: RingSpec): boolean;
  setMute(ring: number, muted: boolean): void;
  /** Moves the tempo, over a short ramp. */
  setTempo(bpm: number, o?: { ramp?: number }): void;
  setSwing(amount: number): void;
  /** Plays a ring's voice once, as a finger would. */
  audition(ring: number): void;
  readonly playing: boolean;
  start(time?: number): void;
  /** Stops the Transport and drops queued swaps; the caller sets every ring again. */
  stop(): void;
  dispose(): void;
}

const MIN_GAP = 0.0005;

export async function build(initial: readonly RingSpec[]): Promise<Engine> {
  const transport = Tone.getTransport();
  transport.swingSubdivision = '8n';
  const PPQ = transport.PPQ;
  const barTicks = PPQ * 4;
  let barSec = 240 / BPM_START;

  const out = new Tone.Limiter(-1).toDestination();
  const master = new Tone.Gain(0.9).connect(out);
  const verb = new Tone.Reverb({ decay: 2.4, preDelay: 0.012, wet: 0.28 }).connect(master);
  try {
    await verb.ready;
  } catch (e) {
    // Nothing else exists yet: free the chain built so far before the rejection propagates.
    for (const n of [verb, master, out]) n.dispose();
    throw e;
  }
  const echo = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.38, wet: 0.3 }).connect(verb);
  const strips = RINGS.map((r) => new Tone.Channel({ volume: r.vol, pan: r.pan }).connect(master));

  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.04,
    octaves: 5.5,
    envelope: { attack: 0.001, decay: 0.32, sustain: 0, release: 0.3 },
  }).connect(strips[0]!);
  const clave = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.07, release: 0.04 },
    harmonicity: 3.4,
    modulationIndex: 18,
    resonance: 2600,
    octaves: 0.6,
    volume: -14,
  }).connect(strips[1]!);
  const shakerBand = new Tone.Filter(6200, 'highpass', -12).connect(strips[2]!);
  const shaker = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.004, decay: 0.07, sustain: 0, release: 0.03 },
    volume: -16,
  }).connect(shakerBand);
  const bassFilter = new Tone.Filter(900, 'lowpass', -24).connect(strips[3]!);
  const bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.006, decay: 0.2, sustain: 0.4, release: 0.1 },
    filter: { Q: 3, type: 'lowpass', rolloff: -24 },
    filterEnvelope: { attack: 0.005, decay: 0.2, sustain: 0.25, release: 0.1, baseFrequency: 160, octaves: 2.8 },
  }).connect(bassFilter);
  const bell = new Tone.FMSynth({
    harmonicity: 3.01,
    modulationIndex: 7,
    envelope: { attack: 0.002, decay: 0.9, sustain: 0, release: 1.2 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.002, decay: 0.4, sustain: 0, release: 0.6 },
  }).connect(strips[4]!);
  strips[4]!.connect(echo);

  // Every voice here is monophonic: a ring's hits must be strictly later than its last one.
  const last = RINGS.map(() => -1);
  const fire = (ring: number, time: number, v: StepValue): boolean => {
    if (time <= last[ring]! + MIN_GAP) return false;
    last[ring] = time;
    const bar = Math.floor((transport.getTicksAtTime(time) + 1) / barTicks);
    const vel = v.step === 0 ? 1 : 0.7 + 0.2 * (v.ord % 2);
    const len = Math.min(0.45, (barSec / v.n) * 0.85);
    const hz = (midi: number) => Tone.Frequency(midi, 'midi').toFrequency();
    switch (ring) {
      case 0:
        kick.triggerAttackRelease('C1', 0.1, time, vel);
        break;
      case 1:
        clave.triggerAttackRelease(940, 0.03, time, vel);
        break;
      case 2:
        shaker.triggerAttackRelease(0.04, time, vel);
        break;
      case 3:
        bass.triggerAttackRelease(hz(bassNote(bar, v.ord)), len, time, vel);
        break;
      default:
        bell.triggerAttackRelease(hz(bellNote(bar, v.ord)), 0.25, time, vel * 0.8);
    }
    return true;
  };

  const slots: Slot[] = [];
  const pendingSeq: (Tone.Sequence<StepValue | null> | null)[] = RINGS.map(() => null);
  const engine: Engine = {
    out,
    onStep: null,
    onBar: null,
    onSwap: null,
    get playing() {
      return transport.state === 'started';
    },
    setRing(ring, spec) {
      const queued = engine.playing;
      const old = slots[ring]!;
      // A change still waiting for its bar line is replaced by this newer one.
      if (old.swapId != null) transport.clear(old.swapId);
      old.swapId = null;
      old.until = Infinity;
      pendingSeq[ring]?.dispose();
      pendingSeq[ring] = null;
      const slot = makeSlot(ring, spec);
      if (!queued) {
        old.seq.dispose();
        slots[ring] = slot;
        slot.seq.start(0);
        return false;
      }
      // The old sequence goes quiet at the next bar line and the new one starts exactly there.
      const margin = (transport.bpm.value / 60) * PPQ * 0.3;
      const tick = (Math.floor((transport.ticks + margin) / barTicks) + 1) * barTicks;
      old.until = tick;
      slot.seq.start(`${tick}i`);
      pendingSeq[ring] = slot.seq;
      old.swapId = transport.scheduleOnce((time) => {
        old.seq.dispose();
        slots[ring] = slot;
        pendingSeq[ring] = null;
        engine.onSwap?.(ring, time);
      }, `${tick}i`);
      return true;
    },
    setMute(ring, muted) {
      strips[ring]!.mute = muted;
    },
    setTempo(bpm, o = {}) {
      barSec = 240 / bpm;
      transport.bpm.rampTo(bpm, o.ramp ?? 0.05);
      echo.delayTime.rampTo((barSec * 3) / 16, o.ramp ?? 0.05);
    },
    setSwing(amount) {
      transport.swing = amount;
    },
    audition(ring) {
      const time = Math.max(Tone.immediate(), last[ring]! + 0.005);
      fire(ring, time, { step: 1, ord: 0, n: 8 });
    },
    start(time) {
      transport.start(time);
    },
    stop() {
      transport.stop();
      for (const s of slots) {
        if (s.swapId != null) transport.clear(s.swapId);
        s.swapId = null;
        s.until = Infinity;
      }
      for (const [i, seq] of pendingSeq.entries()) {
        seq?.dispose();
        pendingSeq[i] = null;
      }
    },
    dispose() {
      for (const s of slots) s.seq.dispose();
      for (const seq of pendingSeq) seq?.dispose();
      const nodes = [kick, clave, shaker, shakerBand, bass, bassFilter, bell, ...strips, echo, verb, master, out];
      for (const n of nodes) n.dispose();
    },
  };

  // A ring's Sequence: its pulses as events, each step one n-th of the bar ("5n" is a fifth of a 4/4 bar).
  function makeSlot(ring: number, spec: RingSpec): Slot {
    const pattern = ringPattern(spec);
    const ord = ordinals(pattern);
    const events = pattern.map((on, step): StepValue | null => (on ? { step, ord: ord[step]!, n: spec.n } : null));
    const slot: Slot = { seq: null as never, until: Infinity, swapId: null };
    slot.seq = new Tone.Sequence<StepValue | null>(
      (time, v) => {
        if (!v || transport.getTicksAtTime(time) >= slot.until - 0.5) return;
        if (fire(ring, time, v)) engine.onStep?.(ring, time, v.step);
      },
      events,
      `${spec.n}n`,
    );
    return slot;
  }

  initial.forEach((spec, ring) => {
    slots[ring] = makeSlot(ring, spec);
    slots[ring]!.seq.start(0);
  });
  transport.scheduleRepeat((time) => {
    engine.onBar?.(time, Math.floor((transport.getTicksAtTime(time) + 1) / barTicks));
  }, '1m', 0);
  return engine;
}
