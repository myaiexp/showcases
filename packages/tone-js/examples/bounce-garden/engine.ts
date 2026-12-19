// Bounce Garden sound: pooled bell, string and wood voices, panned, through delay, reverb, compressor
import * as Tone from 'tone';
import { DEFAULT_BPM, DROP_ORDER } from './data.ts';
import { foldHz } from './scale.ts';
import { Throttle } from './throttle.ts';

export type Kind = 0 | 1 | 2;
const VOICES = 6;

interface Voice {
  synth: Tone.FMSynth | Tone.PluckSynth | Tone.MembraneSynth;
  pan: Tone.Panner;
}

export interface Engine {
  /** The master Limiter: tap it for ears, it already feeds the destination. */
  readonly out: Tone.Limiter;
  /** Plays a ledge note at `time` unless the note budget refuses it; true when it sounded. */
  hit(time: number, kind: Kind, hz: number, vel: number, pan: number): boolean;
  /** Tempo for the echo and (live) the Transport. */
  setTempo(bpm: number): void;
  /** Live only: starts or pauses the dropper loop on the Transport. */
  run(on: boolean): void;
  /** Called from the dropper loop with the dropper and the audio time of its beat. */
  onDrop: ((dropper: number, time: number) => void) | null;
  dispose(): void;
}

export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  const out = new Tone.Limiter(-1).toDestination();
  const comp = new Tone.Compressor({ threshold: -22, ratio: 3, attack: 0.005, release: 0.2 }).connect(out);
  const tone = new Tone.Filter(5200, 'lowpass').connect(comp);
  const bus = new Tone.Gain(0.9).connect(tone);
  const delay = new Tone.FeedbackDelay({ delayTime: (60 / DEFAULT_BPM) * 0.75, feedback: 0.32, wet: 1 });
  const delayOut = new Tone.Gain(0.3);
  const reverb = new Tone.Reverb({ decay: 2.8, preDelay: 0.02, wet: 1 });
  const reverbOut = new Tone.Gain(0.38);
  bus.connect(delay);
  delay.chain(delayOut, tone);
  bus.connect(reverb);
  reverb.chain(reverbOut, tone);
  await reverb.ready;

  const mk = (kind: Kind): Voice['synth'] => {
    if (kind === 0) {
      return new Tone.FMSynth({
        harmonicity: 3.01,
        modulationIndex: 9,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.002, decay: 1.1, sustain: 0, release: 1.1 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.25 },
      });
    }
    if (kind === 1) return new Tone.PluckSynth({ attackNoise: 1.2, dampening: 3200, resonance: 0.93, release: 0.8 });
    return new Tone.MembraneSynth({
      pitchDecay: 0.015,
      octaves: 1.6,
      envelope: { attack: 0.001, decay: 0.28, sustain: 0, release: 0.2 },
    });
  };
  const pools: Voice[][] = ([0, 1, 2] as const).map((kind) =>
    Array.from({ length: VOICES }, () => {
      const synth = mk(kind);
      const pan = new Tone.Panner(0).connect(bus);
      synth.connect(pan);
      return { synth, pan };
    }),
  );

  const throttle = new Throttle(3, VOICES);
  let n = 0;
  const loop = new Tone.Loop((time) => {
    engine.onDrop?.(DROP_ORDER[n++ % DROP_ORDER.length]!, time);
  }, '4n');
  loop.start(0);
  let ran = false;

  const engine: Engine = {
    out,
    onDrop: null,
    hit(time, kind, hz, vel, pan) {
      const i = throttle.take(kind, time, vel);
      if (i < 0) return false;
      const v = pools[kind]![i]!;
      v.pan.pan.setValueAtTime(Math.max(-0.9, Math.min(0.9, pan)), time);
      if (kind === 0) (v.synth as Tone.FMSynth).triggerAttackRelease(hz, 0.06, time, vel);
      else if (kind === 1) {
        const s = v.synth as Tone.PluckSynth;
        // The comb's loop cannot ring above ~170 Hz at the card's sample rate: keep the string low.
        s.volume.setValueAtTime(Tone.gainToDb(Math.max(0.05, vel)) + 2, time);
        s.triggerAttack(foldHz(hz, 82, 165), time);
      } else (v.synth as Tone.MembraneSynth).triggerAttackRelease(hz / 2, 0.08, time, vel);
      return true;
    },
    setTempo(bpm) {
      transport.bpm.rampTo(bpm, 0.1);
      delay.delayTime.rampTo((60 / bpm) * 0.75, 0.1);
    },
    run(on) {
      ran = true;
      if (on) {
        n = 0;
        if (transport.state !== 'started') transport.start('+0.05');
      } else transport.stop();
    },
    dispose() {
      // Only a live engine touched the page's Transport; a card's was the offline one.
      if (ran) {
        transport.stop();
        transport.cancel(0);
      }
      loop.dispose();
      for (const pool of pools) for (const v of pool) {
        v.synth.dispose();
        v.pan.dispose();
      }
      for (const node of [bus, delay, delayOut, reverb, reverbOut, tone, comp, out]) node.dispose();
    },
  };
  return engine;
}
