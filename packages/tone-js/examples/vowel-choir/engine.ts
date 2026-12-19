// Vowel Choir audio: fat-saw chords and pink-noise breath through three parallel formant band-passes
import * as Tone from 'tone';
import { BANDS, CHORDS, TEMPO } from './data.ts';
import { formantsAt } from './formants.ts';

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** The Transport captured at build time (the page's live, the offline one in a card). */
  readonly transport: ReturnType<typeof Tone.getTransport>;
  /** Glides the three formant filters to chart point (x, y) over `ramp` seconds from `time`. */
  puck(x: number, y: number, time: number, ramp: number): void;
  /** Starts chord `pad` and a breath of noise at `time`; it sings until chordOff. */
  chordOn(pad: number, time: number): void;
  chordOff(pad: number, time: number): void;
  /** One chord for `dur` seconds. */
  sing(pad: number, time: number, dur: number): void;
  releaseAll(time: number): void;
  dispose(): void;
}

/** Creates every node the piece will ever use. Awaits the reverb's impulse. */
export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  transport.bpm.value = TEMPO;
  const out = new Tone.Limiter(-1).toDestination();
  const reverb = new Tone.Reverb({ decay: 4.2, preDelay: 0.03, wet: 0.3 });
  reverb.connect(out);
  try {
    await reverb.ready;
  } catch (err) {
    reverb.dispose();
    out.dispose();
    throw err;
  }

  // The only way to the reverb is through the formants: there is no dry path to swamp them.
  const sum = new Tone.Gain(0.9).connect(reverb);
  const bus = new Tone.Gain(1);
  const start = formantsAt(0.5, 0.5);
  const bands = BANDS.map((b, i) => {
    const hz = [start.f1, start.f2, start.f3][i]!;
    const filter = new Tone.Filter({ type: 'bandpass', frequency: hz, Q: b.q, rolloff: -12 });
    const gain = new Tone.Gain(b.gain);
    bus.chain(filter, gain, sum);
    return { filter, gain };
  });

  const vibrato = new Tone.Vibrato({ frequency: 5.3, depth: 0.14, maxDelay: 0.006 }).connect(bus);
  const synth = new Tone.PolySynth(Tone.Synth, {
    volume: -8,
    oscillator: { type: 'fatsawtooth', count: 3, spread: 22 } as Tone.SynthOptions['oscillator'],
    envelope: { attack: 0.32, decay: 0.3, sustain: 0.85, release: 1.1 },
  }).connect(vibrato);
  synth.maxPolyphony = 24;

  const noise = new Tone.Noise('pink').start();
  noise.volume.value = -3;
  const breath = new Tone.AmplitudeEnvelope({ attack: 0.03, decay: 0.38, sustain: 0, release: 0.1 });
  noise.connect(breath);
  breath.connect(bus);

  const notes = CHORDS.map((c) => Tone.Frequency(c.root).harmonize(c.intervals).map((f) => f.toFrequency()));

  return {
    out,
    transport,
    puck(x, y, time, ramp) {
      const f = formantsAt(x, y);
      const hz = [f.f1, f.f2, f.f3];
      bands.forEach((b, i) => b.filter.frequency.rampTo(hz[i]!, ramp, time));
    },
    chordOn(pad, time) {
      synth.triggerAttack(notes[pad]!, time, 0.8);
      breath.triggerAttackRelease(0.05, time);
    },
    chordOff: (pad, time) => void synth.triggerRelease(notes[pad]!, time),
    sing(pad, time, dur) {
      synth.triggerAttackRelease(notes[pad]!, dur, time, 0.8);
      breath.triggerAttackRelease(0.05, time);
    },
    releaseAll: (time) => void synth.releaseAll(time),
    dispose() {
      synth.dispose();
      vibrato.dispose();
      noise.stop();
      noise.dispose();
      breath.dispose();
      bus.dispose();
      for (const b of bands) {
        b.filter.dispose();
        b.gain.dispose();
      }
      sum.dispose();
      reverb.dispose();
      out.dispose();
    },
  };
}
