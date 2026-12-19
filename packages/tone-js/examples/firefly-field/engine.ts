// Firefly audio: six FM chirpers through AmplitudeEnvelope and HRTF Panner3D, reverb send, meadow bed
import * as Tone from 'tone';
import { Bookings } from './booking.ts';
import { BAR, BEAT, BPM, FIREFLIES, FLY_COUNT, PANNING_MODEL } from './data.ts';

/** Shortest wait between two chirps of one firefly: its envelope is monophonic. */
const GAP = 0.26;
const DOUBLE_AT = 0.13;
/** A chorus bar is four beats; the loops keep quiet through it and a little after. */
const CHORUS_TAIL = 0.4;
/** A chorus beat's envelope: the chirp and its release. */
const BEAT_SPAN = 0.25;

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** Called with a firefly index and the audio time of each chirp that will sound. */
  onChirp: ((i: number, time: number) => void) | null;
  /** Sets firefly `i`'s head-space position (x right, y up, f forward), ramping over `ramp` s from `time`. */
  place(i: number, x: number, y: number, f: number, time: number, ramp: number): void;
  /** Firefly `i` answers a call: a chirp at or after `time`. Returns the time it sounds. */
  call(i: number, time: number): number;
  /** All six sing four beats together from `start`, a bar line; a voice already booked past a beat skips it. */
  chorus(start: number): void;
  /** The audio time of the next bar line that is far enough ahead, and clear of any chorus already booked. */
  nextBar(now: number): number;
  /** Runs `fn` with the audio time when the Transport reaches `time`, in order with the loops. */
  at(time: number, fn: (time: number) => void): void;
  start(): void;
  stop(): void;
  dispose(): void;
}

interface Voice {
  osc: Tone.FMOscillator;
  env: Tone.AmplitudeEnvelope;
  trim: Tone.Gain;
  panner: Tone.Panner3D;
  loop: Tone.Loop;
}

/** Creates every node the piece will ever use. Awaits the reverb's impulse. */
export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  transport.bpm.value = BPM;
  const out = new Tone.Limiter(-1).toDestination();
  const reverb = new Tone.Reverb({ decay: 3.6, preDelay: 0.03, wet: 1 });
  reverb.connect(out);
  const dry = new Tone.Gain(1).connect(out);
  const send = new Tone.Gain(0.42).connect(reverb);
  await reverb.ready;

  // The meadow bed: pink noise swept slowly by an AutoFilter, quiet enough to be air.
  const bedGain = new Tone.Gain(1).connect(out);
  const bedFilter = new Tone.AutoFilter({ frequency: 0.07, baseFrequency: 280, octaves: 2.4, depth: 0.9, filter: { type: 'bandpass', Q: 0.9, rolloff: -12 } });
  bedFilter.connect(bedGain);
  const bed = new Tone.Noise({ type: 'pink', volume: -34 }).connect(bedFilter);
  bedFilter.start();
  bed.start();

  const booked = new Bookings(FLY_COUNT);
  let chorusEnd = -Infinity;

  const voices: Voice[] = [];
  let self: Engine | null = null;
  FIREFLIES.forEach((f, i) => {
    const osc = new Tone.FMOscillator({ frequency: f.hz, type: 'sine', modulationType: 'sine', harmonicity: f.harmonicity, modulationIndex: f.index, volume: -6 });
    const env = new Tone.AmplitudeEnvelope({ attack: 0.012, decay: 0.16, sustain: 0, release: 0.12 });
    const trim = new Tone.Gain(1.5);
    const panner = new Tone.Panner3D({ panningModel: PANNING_MODEL, distanceModel: 'inverse', refDistance: 1, rolloffFactor: 1.2, positionX: 0, positionY: 0, positionZ: -4 });
    osc.chain(env, trim, panner);
    panner.connect(dry);
    panner.connect(send);
    osc.start();
    const v: Voice = { osc, env, trim, panner, loop: null as unknown as Tone.Loop };
    // A loop fires at most once per time, and a quiet chance keeps the field unhurried.
    v.loop = new Tone.Loop({
      interval: f.interval,
      probability: f.probability,
      callback: (time) => {
        const span = (f.double ? DOUBLE_AT : 0) + GAP;
        if (booked.book(i, time, span)) sing(i, time, 0.55 + Math.random() * 0.4, f.double);
      },
    });
    v.loop.start(f.offset);
    voices.push(v);
  });

  /** One chirp, already booked: a short upward glide, doubled for some. */
  const sing = (i: number, time: number, vel: number, double: boolean): void => {
    const f = FIREFLIES[i]!;
    const v = voices[i]!;
    const tweet = (at: number, level: number): void => {
      v.osc.frequency.setValueAtTime(f.hz, at);
      v.osc.frequency.exponentialRampToValueAtTime(f.hz * f.lift, at + 0.07);
      v.env.triggerAttackRelease(0.06, at, level);
    };
    tweet(time, vel);
    if (double) tweet(time + DOUBLE_AT, vel * 0.8);
    self?.onChirp?.(i, time);
  };

  const engine: Engine = {
    out,
    onChirp: null,
    place(i, x, y, f, time, ramp) {
      const p = voices[i]!.panner;
      // Web Audio's listener looks down -z, so "forward" is negative z.
      if (ramp <= 0) {
        p.positionX.setValueAtTime(x, time);
        p.positionY.setValueAtTime(y, time);
        p.positionZ.setValueAtTime(-f, time);
        return;
      }
      p.positionX.rampTo(x, ramp, time);
      p.positionY.rampTo(y, ramp, time);
      p.positionZ.rampTo(-f, ramp, time);
    },
    call(i, time) {
      const t = booked.bookAfter(i, time, DOUBLE_AT + GAP);
      sing(i, t, 1, true);
      return t;
    },
    chorus(start) {
      chorusEnd = Math.max(chorusEnd, start + BAR + CHORUS_TAIL);
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < FLY_COUNT; i++) {
          const at = start + k * BEAT + i * 0.045;
          if (!booked.book(i, at, BEAT_SPAN)) continue;
          const v = voices[i]!;
          const f = FIREFLIES[i]!;
          v.osc.frequency.setValueAtTime(f.hz, at);
          v.osc.frequency.exponentialRampToValueAtTime(f.hz * (k === 3 ? f.lift * f.lift : f.lift), at + 0.08);
          v.env.triggerAttackRelease(0.09, at, k === 0 ? 0.95 : 0.7);
          self?.onChirp?.(i, at);
        }
      }
      // The loops stay quiet through the bar and a little after.
      for (let i = 0; i < FLY_COUNT; i++) booked.hold(i, start + BAR + CHORUS_TAIL);
    },
    nextBar(now) {
      const t = transport.state === 'started' ? transport.nextSubdivision('1m') : now + BAR;
      let bar = t - now < 0.4 ? t + BAR : t;
      while (bar < chorusEnd) bar += BAR;
      return bar;
    },
    at(time, fn) {
      transport.schedule(fn, time);
    },
    start() {
      if (transport.state !== 'started') transport.start();
    },
    stop() {
      transport.stop();
    },
    dispose() {
      for (const v of voices) {
        v.loop.stop();
        v.loop.dispose();
        stopQuietly(v.osc);
        v.osc.dispose();
        v.env.dispose();
        v.trim.dispose();
        v.panner.dispose();
      }
      stopQuietly(bed);
      bed.dispose();
      bedFilter.stop();
      bedFilter.dispose();
      bedGain.dispose();
      send.dispose();
      dry.dispose();
      reverb.dispose();
      out.dispose();
    },
  };
  self = engine;
  return engine;
}

/** A source that already ended with its context may refuse to stop. */
function stopQuietly(s: { stop(): unknown }): void {
  try {
    s.stop();
  } catch {
    /* already stopped */
  }
}
