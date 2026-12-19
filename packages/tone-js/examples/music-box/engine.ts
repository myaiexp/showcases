// Music Box: the audio engine: bell tines, body, room, pluck tick and crank ratchet, and the pin Part
import * as Tone from 'tone';
import { CENTS, TINE_NAMES } from './data.ts';
import { stepTime, type Pins } from './pins.ts';

export interface PinEvent {
  step: number;
  tine: number;
}

export interface Engine {
  /** The master Limiter: what the analysers listen to. */
  readonly out: Tone.Limiter;
  readonly transport: ReturnType<typeof Tone.getTransport>;
  /** Plays a tine the instant it is asked (a finger's note), and the crank's pawl likewise. */
  pluckNow(tine: number, velocity?: number): void;
  ratchetNow(): void;
  /** The drum's position in steps, read from the Transport at the moment it is heard. */
  stepPosNow(): number;
  /** Starts (or resumes) the Transport at `bpm`; `tempo` glides it; `halt` pauses where it is. */
  run(bpm: number): void;
  tempo(bpm: number): void;
  halt(): void;
  /** Plays a tine at audio time `time`. */
  pluck(tine: number, time: number, velocity?: number): void;
  /** The faint comb tick under a pluck. At most one per instant, so chords tick once. */
  tick(time: number): void;
  /** One click of the crank's pawl. */
  ratchet(time: number): void;
  /** Creates the looping 2-bar Part of pins; `onPin` runs for each pin at its audio time. */
  startPart(onPin: (time: number, pin: PinEvent) => void): void;
  /** Puts a pin in or takes it out of the running Part. */
  setPin(step: number, tine: number, on: boolean): void;
  /** Replaces every pin in the Part with `pins`. */
  loadPins(pins: Pins): void;
  dispose(): void;
}

/** Creates every node the box will ever use. Awaits the reverb so cards and live start alike. */
export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  const out = new Tone.Limiter(-1).toDestination();
  const room = new Tone.Reverb({ decay: 1.7, preDelay: 0.012, wet: 0.2 }).connect(out);
  const body = new Tone.Filter({ type: 'lowpass', frequency: 5200, rolloff: -12, Q: 0.6 }).connect(room);
  const bells = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.5,
    modulationIndex: 6,
    oscillator: { type: 'sine' },
    modulation: { type: 'sine' },
    envelope: { attack: 0.001, decay: 1.5, sustain: 0, release: 1 },
    modulationEnvelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.25 },
  }).connect(body);
  bells.maxPolyphony = 16;
  bells.volume.value = -9;

  const tickBand = new Tone.Filter({ type: 'bandpass', frequency: 2600, Q: 1.1 }).connect(out);
  const ticker = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.001, decay: 0.014, sustain: 0, release: 0.01 },
    volume: -26,
  }).connect(tickBand);
  const pawl = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.035, release: 0.01 },
    harmonicity: 5.1,
    modulationIndex: 14,
    resonance: 3200,
    octaves: 1,
    volume: -24,
  }).connect(out);
  await room.ready;

  // Each tine is filed a few cents off true: Frequency(...).transpose takes semitones.
  const tines = TINE_NAMES.map((name, i) => Tone.Frequency(name).transpose(CENTS[i]! / 100).toFrequency());

  let lastTick = -1;
  let lastPawl = -1;
  let part: Tone.Part<PinEvent> | null = null;
  const values = new Map<number, PinEvent>();

  const engine: Engine = {
    out,
    transport,
    pluck(tine, time, velocity = 0.7) {
      bells.triggerAttackRelease(tines[tine]!, 0.4, time, velocity);
    },
    pluckNow: (tine, velocity) => engine.pluck(tine, Tone.immediate(), velocity),
    ratchetNow: () => engine.ratchet(Tone.immediate()),
    stepPosNow: () => transport.getTicksAtTime(Tone.immediate()) / (transport.PPQ / 4),
    run(bpm) {
      transport.bpm.value = bpm;
      if (transport.state !== 'started') transport.start();
    },
    tempo: (bpm) => void transport.bpm.rampTo(bpm, 0.1),
    halt: () => void transport.pause(),
    tick(time) {
      if (time <= lastTick) return;
      lastTick = time;
      ticker.triggerAttackRelease(0.012, time, 0.8);
    },
    ratchet(time) {
      if (time <= lastPawl + 0.02) return;
      lastPawl = time;
      pawl.triggerAttackRelease(260, 0.02, time, 0.9);
    },
    startPart(onPin) {
      part = new Tone.Part<PinEvent>((time, pin) => onPin(time, pin));
      part.loop = true;
      part.loopEnd = '2m';
      part.start(0);
    },
    setPin(step, tine, on) {
      if (!part) return;
      const key = step * 16 + tine;
      const had = values.get(key);
      if (on && !had) {
        const v = { step, tine };
        values.set(key, v);
        part.add(stepTime(step), v);
      } else if (!on && had) {
        values.delete(key);
        part.remove(stepTime(step), had);
      }
    },
    loadPins(pins) {
      if (!part) return;
      part.clear();
      values.clear();
      for (const [s, t] of pins.list()) engine.setPin(s, t, true);
    },
    dispose() {
      part?.dispose();
      for (const n of [bells, ticker, pawl, tickBand, body, room, out]) n.dispose();
    },
  };
  return engine;
}
