// Theremin audio: four pooled voices (fat synth, filter, vibrato LFO) into chorus, echo, reverb, limiter
import * as Tone from 'tone';
import { ECHOES, type WaveId } from './data.ts';
import { cutoffAt, vibratoCents } from './pitch.ts';

export const VOICES = 4;
const VIBRATO_RANGE = 50; // cents: the LFO swings +-50, its amplitude scales that down

interface Voice {
  synth: Tone.Synth;
  filter: Tone.Filter;
  lfo: Tone.LFO;
  pan: Tone.Panner;
}

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** Touches voice `i` down at pitch `hz` and brightness `b` (0..1). */
  attack(i: number, hz: number, b: number, time: number): void;
  /** Moves voice `i` to a new pitch and brightness, gliding over `glide` seconds. */
  glide(i: number, hz: number, b: number, time: number, glide: number): void;
  release(i: number, time: number): void;
  setWave(wave: WaveId): void;
  setEcho(level: number): void;
  dispose(): void;
}

/** Creates every node the piece will ever use. Awaits the reverb's impulse. */
export async function build(): Promise<Engine> {
  const out = new Tone.Limiter(-1).toDestination();
  const reverb = new Tone.Reverb({ decay: 3.4, preDelay: 0.02, wet: 0.34 });
  const echo = new Tone.PingPongDelay({ delayTime: 0.3, feedback: ECHOES[1].feedback, wet: ECHOES[1].wet });
  const chorus = new Tone.Chorus({ frequency: 1.4, delayTime: 3.5, depth: 0.7, wet: 0.5 }).start();
  chorus.chain(echo, reverb, out);
  await reverb.ready;

  const voices: Voice[] = Array.from({ length: VOICES }, (_, i) => {
    const synth = new Tone.Synth({
      volume: -13,
      oscillator: { type: 'fattriangle', count: 3, spread: 16 } as Tone.SynthOptions['oscillator'],
      envelope: { attack: 0.06, decay: 0.15, sustain: 0.9, release: 0.7 },
    });
    const filter = new Tone.Filter({ type: 'lowpass', frequency: 2000, Q: 2.2, rolloff: -12 });
    const pan = new Tone.Panner(-0.5 + i / 3);
    const lfo = new Tone.LFO({ frequency: 5.1 + i * 0.4, min: -VIBRATO_RANGE, max: VIBRATO_RANGE, amplitude: 0 });
    lfo.connect(synth.detune);
    lfo.start();
    synth.chain(filter, pan, chorus);
    return { synth, filter, lfo, pan };
  });

  const shape = (v: Voice, b: number, time: number, ramp: number): void => {
    if (ramp > 0) {
      v.filter.frequency.rampTo(cutoffAt(b), ramp, time);
      v.lfo.amplitude.rampTo(vibratoCents(b) / VIBRATO_RANGE, ramp, time);
    } else {
      v.filter.frequency.setValueAtTime(cutoffAt(b), time);
      v.lfo.amplitude.setValueAtTime(vibratoCents(b) / VIBRATO_RANGE, time);
    }
  };

  return {
    out,
    attack(i, hz, b, time) {
      const v = voices[i]!;
      shape(v, b, time, 0);
      v.synth.triggerAttack(hz, time, 0.9);
    },
    glide(i, hz, b, time, glide) {
      const v = voices[i]!;
      v.synth.frequency.rampTo(hz, glide, time);
      shape(v, b, time, 0.06);
    },
    release: (i, time) => void voices[i]!.synth.triggerRelease(time),
    setWave(wave) {
      for (const v of voices) v.synth.oscillator.type = wave;
    },
    setEcho(level) {
      const e = ECHOES[Math.min(ECHOES.length - 1, Math.max(0, level))]!;
      echo.wet.rampTo(e.wet, 0.1);
      echo.feedback.rampTo(e.feedback, 0.1);
    },
    dispose() {
      for (const v of voices) {
        v.synth.dispose();
        v.filter.dispose();
        v.pan.dispose();
        v.lfo.dispose();
      }
      chorus.dispose();
      echo.dispose();
      reverb.dispose();
      out.dispose();
    },
  };
}
