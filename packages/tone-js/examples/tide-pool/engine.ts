// Tide Pool audio: a voiced pad, five creature loops on FM voice pools, a pebble pool, a swept drone
import * as Tone from 'tone';
import { BPM, CHORDS, CREATURES } from './data.ts';
import { chordIndexAt, chordTones, mtof, padMoves, pickTone } from './harmony.ts';

const PAD_VOICES = 8;
const POOL = 2;
const PEBBLES = 3;
const MAX_PROB = 0.95;

export interface Hooks {
  /** A creature sounded `midi` at audio `time`. */
  note(creature: number, midi: number, time: number): void;
  /** Chord `index` began at audio `time`. */
  chord(index: number, time: number): void;
}

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** Filled in by the caller (Object.assign); called from Transport callbacks with their audio time. */
  readonly hooks: Hooks;
  readonly running: boolean;
  /** The chord sounding (or last sounding). */
  chord(): number;
  /** Starts the Transport (pad, creatures, drone) at `time`. */
  start(time: number): void;
  stop(time: number): void;
  /** Where a pebble dropped now lands: the next 16th while running, else `Tone.immediate()`. */
  nextStep(): number;
  /** Drops a pebble of the given pitch from the pool position `pan` (-1..1); false when its voice is still busy at that time (dropped). */
  pebble(midi: number, pan: number, time: number, velocity: number): boolean;
  /** Pans creature `i` toward `pan` over `over` seconds. */
  pan(i: number, pan: number, time: number, over: number): void;
  /** Creature density, 0..1. */
  setTide(tide: number): void;
  /** Reverb and filter depth, 0..1. */
  setDepth(depth: number): void;
  dispose(): void;
}

/** Creates every node, loop and event the piece will ever use. Awaits the reverb's impulse. */
export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  transport.bpm.value = BPM;
  const out = new Tone.Limiter(-1).toDestination();
  const reverb = new Tone.Reverb({ decay: 6, preDelay: 0.03, wet: 0.5 });
  const mix = new Tone.Gain(0.9);
  mix.chain(reverb, out);
  try {
    await reverb.ready;
  } catch (err) {
    mix.dispose();
    reverb.dispose();
    out.dispose();
    throw err;
  }

  // Pad: eight AM voices; notes shared between chords keep ringing, only the changing ones move.
  const padFilter = new Tone.AutoFilter({ frequency: 0.07, baseFrequency: 420, octaves: 2.6, depth: 0.8 }).start();
  const chorus = new Tone.Chorus({ frequency: 0.3, delayTime: 4, depth: 0.6, wet: 0.6 }).start();
  padFilter.chain(chorus, mix);
  const pad = Array.from({ length: PAD_VOICES }, () => {
    const s = new Tone.AMSynth({
      volume: -22,
      harmonicity: 1,
      oscillator: { type: 'fatsine', count: 2, spread: 12 } as Tone.AMSynthOptions['oscillator'],
      envelope: { attack: 2.6, decay: 1, sustain: 1, release: 4.5 },
      modulation: { type: 'sine' },
      modulationEnvelope: { attack: 3, decay: 1, sustain: 1, release: 4.5 },
    });
    s.connect(padFilter);
    return s;
  });
  const held = new Map<number, number>();
  let nextVoice = 0;
  const voice = (): number => {
    for (let k = 0; k < PAD_VOICES; k++) {
      const v = (nextVoice + k) % PAD_VOICES;
      if (![...held.values()].includes(v)) {
        nextVoice = (v + 1) % PAD_VOICES;
        return v;
      }
    }
    return nextVoice;
  };
  const setPad = (notes: readonly number[], time: number): void => {
    const { release, attack } = padMoves([...held.keys()], notes);
    for (const n of release) {
      pad[held.get(n)!]!.triggerRelease(time);
      held.delete(n);
    }
    for (const n of attack) {
      const v = voice();
      pad[v]!.triggerAttack(mtof(n), time, 0.8);
      held.set(n, v);
    }
  };

  // Drone: a low D under a swept low-pass, ramped in with the pool.
  const droneGain = new Tone.Gain(0);
  const droneFilter = new Tone.Filter({ type: 'lowpass', frequency: 300, Q: 2, rolloff: -24 });
  const droneLfo = new Tone.LFO({ frequency: 0.045, min: 130, max: 800 }).connect(droneFilter.frequency).start();
  const drones = [38, 50].map((m, i) => new Tone.Oscillator({ frequency: mtof(m), type: 'sine4', volume: -20 - i * 6 }).start());
  for (const d of drones) d.connect(droneFilter);
  droneFilter.chain(droneGain, mix);

  // Creatures: a pool of FM voices each, panned by position.
  const bus = new Tone.Gain(0.85).connect(mix);
  const FM = [
    { harmonicity: 1, modulationIndex: 1.6, attack: 0.07 },
    { harmonicity: 2, modulationIndex: 2.2, attack: 0.012 },
    { harmonicity: 3, modulationIndex: 1.4, attack: 0.18 },
    { harmonicity: 4, modulationIndex: 1.8, attack: 0.01 },
    { harmonicity: 2, modulationIndex: 1.1, attack: 0.02 },
  ];
  const creatures = CREATURES.map((spec, i) => {
    const pan = new Tone.Panner(spec.home[0]).connect(bus);
    const synths = Array.from({ length: POOL }, () => {
      const f = FM[i]!;
      const s = new Tone.FMSynth({
        volume: -15,
        harmonicity: f.harmonicity,
        modulationIndex: f.modulationIndex,
        oscillator: { type: 'sine' },
        envelope: { attack: f.attack, decay: 0.7, sustain: 0, release: 1.8 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: f.attack, decay: 0.35, sustain: 0, release: 1 },
      });
      s.connect(pan);
      return s;
    });
    return { spec, pan, synths, next: 0, last: null as number | null, base: spec.probability };
  });

  const chordAt = (time: number): number => chordIndexAt(transport.getTicksAtTime(time), transport.PPQ);
  let current = 0;
  let running = false;
  const hooks: Hooks = { note: () => {}, chord: () => {} };

  const chordEvent = transport.scheduleRepeat((time) => {
    const idx = chordAt(time);
    current = idx;
    setPad(CHORDS[idx]!.pad, time);
    hooks.chord(idx, time);
  }, '2m', 0);

  const loops = creatures.map((c, i) => {
    const loop = new Tone.Loop((time) => {
      const idx = chordAt(time);
      const tones = chordTones(CHORDS[idx]!, c.spec.lo, c.spec.hi);
      const midi = pickTone(tones, c.last, Math.random);
      c.last = midi;
      const s = c.synths[c.next]!;
      c.next = (c.next + 1) % POOL;
      s.triggerAttackRelease(mtof(midi), c.spec.hold, time, 0.45 + Math.random() * 0.4);
      hooks.note(i, midi, time);
    }, c.spec.interval);
    loop.probability = c.base;
    loop.humanize = 0.12;
    loop.start(0.6 + i * 0.7);
    return loop;
  });

  // Pebbles: three round-robin voices.
  const pebblePan = new Tone.Panner(0).connect(mix);
  const pebbles = Array.from({ length: PEBBLES }, () => {
    const s = new Tone.FMSynth({
      volume: -12,
      harmonicity: 3,
      modulationIndex: 1.2,
      envelope: { attack: 0.004, decay: 0.5, sustain: 0, release: 1.6 },
      modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.5 },
    });
    s.connect(pebblePan);
    return s;
  });
  let pebbleNext = 0;
  const pebbleLast: number[] = pebbles.map(() => -1);

  return {
    out,
    hooks,
    get running() {
      return running;
    },
    chord: () => current,
    start(time) {
      running = true;
      transport.start(time);
      droneGain.gain.rampTo(0.55, 5, time);
    },
    stop(time) {
      running = false;
      transport.stop(time);
      setPad([], time);
      droneGain.gain.rampTo(0, 2.5, time);
    },
    nextStep: () => (running && transport.state === 'started' ? transport.nextSubdivision('16n') || Tone.immediate() : Tone.immediate()),
    pebble(midi, pan, time, velocity) {
      const v = pebbleNext;
      // Voices are monophonic: a start time must be strictly later than the voice's last one.
      if (time <= pebbleLast[v]! + 0.001) return false;
      pebbleLast[v] = time;
      const s = pebbles[v]!;
      pebbleNext = (pebbleNext + 1) % PEBBLES;
      pebblePan.pan.setValueAtTime(pan, time);
      s.triggerAttackRelease(mtof(midi), 0.3, time, velocity);
      return true;
    },
    pan: (i, p, time, over) => void creatures[i]!.pan.pan.rampTo(p, over, time),
    setTide(t) {
      const mult = 0.4 + 1.2 * t;
      loops.forEach((l, i) => (l.probability = Math.min(MAX_PROB, creatures[i]!.base * mult)));
    },
    setDepth(d) {
      reverb.wet.rampTo(0.3 + 0.5 * d, 0.2);
      padFilter.baseFrequency = 700 - 520 * d;
      droneLfo.max = 1000 - 600 * d;
    },
    dispose() {
      transport.clear(chordEvent);
      transport.stop();
      loops.forEach((l) => l.dispose());
      for (const c of creatures) {
        c.synths.forEach((s) => s.dispose());
        c.pan.dispose();
      }
      pad.forEach((s) => s.dispose());
      pebbles.forEach((s) => s.dispose());
      pebblePan.dispose();
      drones.forEach((d) => d.dispose());
      droneLfo.dispose();
      droneFilter.dispose();
      droneGain.dispose();
      padFilter.dispose();
      chorus.dispose();
      bus.dispose();
      mix.dispose();
      reverb.dispose();
      out.dispose();
    },
  };
}
