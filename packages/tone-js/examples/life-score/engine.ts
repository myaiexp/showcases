// Life Score engine: a PolySynth and a MonoSynth bass through echo, widener and reverb; a step and a bar clock
import * as Tone from 'tone';
import { freqOfMidi } from './data.ts';

export interface Engine {
  /** The master Limiter: tap it for ears. */
  readonly out: Tone.Limiter;
  /** Set by the driver: a 16th step, then the bar line (both at audio time). */
  onStep: ((time: number) => void) | null;
  onBar: ((time: number) => void) | null;
  /** Length of one 16th in seconds at the current tempo. */
  readonly stepLen: number;
  /** One PolySynth note at `time`. */
  note(midi: number, time: number, vel: number): void;
  /**
   * The bass note at `time`. A MonoSynth throws on two notes at one time, so a note that is not
   * after the last one is dropped; returns whether it sounded.
   */
  bass(midi: number, time: number, vel: number): boolean;
  /** Earliest time a bass note can start now: after the last one. */
  bassFree(): number;
  tempo(bpm: number, o?: { at?: number; ramp?: number }): void;
  start(time?: number): void;
  /** Stops the Transport and lets every voice go. */
  stop(): void;
  dispose(): void;
}

export const MAX_VOICES = 32;

export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  let stepLen = 15 / 112;

  const out = new Tone.Limiter(-1).toDestination();
  const master = new Tone.Gain(0.8).connect(out);

  // Echo, then width, then room: the poly goes through all three, the bass skips them.
  const verb = new Tone.Reverb({ decay: 3.2, preDelay: 0.015, wet: 0.28 });
  await verb.ready;
  verb.connect(master);
  const widener = new Tone.StereoWidener(0.75).connect(verb);
  const delay = new Tone.PingPongDelay({ delayTime: '8n.', feedback: 0.36, wet: 0.3 }).connect(widener);

  const poly = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle8' },
    envelope: { attack: 0.004, decay: 0.16, sustain: 0.06, release: 0.16 },
  });
  poly.maxPolyphony = MAX_VOICES;
  poly.volume.value = -7;
  poly.connect(delay);

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.006, decay: 0.2, sustain: 0.4, release: 0.1 },
    filter: { Q: 2, type: 'lowpass', rolloff: -24 },
    filterEnvelope: { attack: 0.006, decay: 0.18, sustain: 0.25, release: 0.1, baseFrequency: 160, octaves: 2.4 },
    volume: -6,
  }).connect(master);

  let lastBass = -Infinity;
  const ids: number[] = [];
  const engine: Engine = {
    out,
    onStep: null,
    onBar: null,
    get stepLen() {
      return stepLen;
    },
    note(midi, time, vel) {
      poly.triggerAttackRelease(freqOfMidi(midi), stepLen * 0.45, time, vel);
    },
    bass(midi, time, vel) {
      if (time <= lastBass + 0.001) return false;
      lastBass = time;
      bass.triggerAttackRelease(freqOfMidi(midi), stepLen * 0.9, time, vel);
      return true;
    },
    bassFree: () => lastBass + 0.01,
    tempo(bpm, o = {}) {
      stepLen = 15 / bpm;
      transport.bpm.rampTo(bpm, o.ramp ?? 0.05, o.at);
      delay.delayTime.value = (60 / bpm) * 0.75;
    },
    start(time) {
      transport.start(time);
    },
    stop() {
      transport.stop();
      poly.releaseAll(Tone.immediate());
      bass.triggerRelease(Math.max(Tone.immediate(), lastBass + 0.002));
    },
    dispose() {
      for (const id of ids) transport.clear(id);
      for (const n of [poly, bass, delay, widener, verb, master, out]) n.dispose();
    },
  };
  ids.push(
    transport.scheduleRepeat((t) => engine.onStep?.(t), '16n', 0),
    transport.scheduleRepeat((t) => engine.onBar?.(t), '1m', 0),
  );
  return engine;
}
