// Patch Bay's audio: every module's nodes built once, cables mapped to live connect/disconnect
import * as Tone from 'tone';
import { defaultKnobs, MODULE_IDS, type ModuleId } from './modules.ts';
import { cvLoad, resolve, softClip, SOFT_CEIL, type Link, type Patch } from './patch.ts';

export const TAP_SIZE = 512;
type Setter = (v: number | string, ramp: number) => void;

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** Makes the live cables match `patch`: connects what is new, disconnects what is gone. */
  setPatch(patch: Patch): void;
  /** Sets a knob ('vcf.freq'); `ramp` seconds of smoothing for a live move, 0 to set it outright. */
  knob(key: string, v: number | string, ramp?: number): void;
  /** Sounds MIDI note `midi` on both VCOs from `time`, gliding over `glide` seconds. */
  pitch(midi: number, time: number, glide?: number): void;
  gate(on: boolean, time: number): void;
  /** Copies the module's latest TAP_SIZE samples into `into`; false when the module has no tap. */
  tap(id: ModuleId, into: Float32Array): boolean;
  dispose(): void;
}

const CV_KEYS = ['vco1.pitch', 'vco2.pitch', 'vcf.cut', 'vca.cv'] as const;
const hzOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Creates every node the piece will ever use. `taps` adds a Waveform per module for the scopes (live only). */
export function build(taps: boolean): Engine {
  const out = new Tone.Limiter(-1).toDestination();
  const master = new Tone.Volume(-6).connect(out);

  const vco = (): Tone.Oscillator => new Tone.Oscillator({ type: 'sawtooth', frequency: 110, volume: -12 }).start();
  const vco1 = vco();
  const vco2 = vco();
  const noise = new Tone.Noise({ type: 'white', volume: -14 }).start();
  const lfo = new Tone.LFO({ frequency: 3, min: -1, max: 1, type: 'sine' }).start();
  const env = new Tone.Envelope({ attack: 0.01, decay: 0.3, sustain: 0.6, release: 0.3 });
  const vcf = new Tone.Filter({ type: 'lowpass', frequency: 1200, Q: 2, rolloff: -24 });
  const vca = new Tone.Gain(0);
  const delay = new Tone.FeedbackDelay({ delayTime: 0.25, feedback: 0.4, wet: 0.4 });
  // Whatever leaves the Delay is soft-clipped (never beyond +-SOFT_CEIL) and then trimmed, so a loop through
  // another module, even a resonant filter, saturates instead of growing: nothing runaway reaches a biquad.
  const clip = new Tone.WaveShaper((x) => softClip(x), 2048);
  const delayOut = new Tone.Gain(0.75);
  delay.chain(clip, delayOut);

  // CV inputs: the cable's signal times the amount knob, summed into the Param it names.
  const mult = Object.fromEntries(CV_KEYS.map((k) => [k, new Tone.Multiply(0)])) as Record<(typeof CV_KEYS)[number], Tone.Multiply>;
  mult['vco1.pitch'].connect(vco1.detune);
  mult['vco2.pitch'].connect(vco2.detune);
  mult['vcf.cut'].connect(vcf.frequency);
  mult['vca.cv'].connect(vca.gain);

  const source: Partial<Record<ModuleId, Tone.ToneAudioNode>> = { vco1, vco2, noise, lfo, env, vcf, vca, delay: delayOut };
  const dest: Record<string, Tone.ToneAudioNode> = { vcf, vca, delay, out: master, ...mult };

  const wave: Partial<Record<ModuleId, Tone.Waveform>> = {};
  if (taps) {
    for (const id of MODULE_IDS) {
      const node = source[id];
      if (!node) continue;
      const w = new Tone.Waveform(TAP_SIZE);
      node.connect(w);
      wave[id] = w;
    }
  }

  let note = 48;
  const coarse = [0, 0];
  const amount: Record<string, number> = {};
  let load = new Map<string, number>();
  const links = new Map<string, Link>();

  const retune = (time: number, glide: number): void => {
    [vco1, vco2].forEach((o, i) => {
      const hz = hzOf(note + coarse[i]!);
      if (glide > 0) o.frequency.rampTo(hz, glide, time);
      else o.frequency.setValueAtTime(hz, time);
    });
  };
  const setAmount = (key: string, ramp: number): void => {
    const m = mult[key as keyof typeof mult];
    const v = (load.get(key) ?? 0) > 0 ? (amount[key] ?? 0) : 0; // an unpatched input adds nothing
    if (ramp > 0) m.factor.rampTo(v, ramp);
    else m.factor.value = v;
  };
  const param = <U extends Tone.Unit.UnitName>(p: Tone.Param<U> | Tone.Signal<U>, v: number, ramp: number): void => {
    if (ramp > 0) p.rampTo(v, ramp);
    else p.value = v as Tone.Unit.UnitMap[U];
  };

  const setters: Record<string, Setter> = {
    'vco1.wave': (v) => void (vco1.type = v as Tone.ToneOscillatorType),
    'vco2.wave': (v) => void (vco2.type = v as Tone.ToneOscillatorType),
    'vco1.coarse': (v) => {
      coarse[0] = Number(v);
      retune(Tone.immediate(), 0);
    },
    'vco2.coarse': (v) => {
      coarse[1] = Number(v);
      retune(Tone.immediate(), 0);
    },
    'noise.color': (v) => void (noise.type = v as 'white' | 'pink' | 'brown'),
    'lfo.shape': (v) => void (lfo.type = v as Tone.ToneOscillatorType),
    'lfo.rate': (v, r) => param(lfo.frequency, Number(v), r),
    'env.attack': (v) => void (env.attack = Number(v)),
    'env.decay': (v) => void (env.decay = Number(v)),
    'env.sustain': (v) => void (env.sustain = Number(v)),
    'env.release': (v) => void (env.release = Number(v)),
    'vcf.type': (v) => void (vcf.type = v as BiquadFilterType),
    'vcf.freq': (v, r) => param(vcf.frequency, Number(v), r),
    'vcf.res': (v, r) => param(vcf.Q, Number(v), r),
    'delay.time': (v, r) => param(delay.delayTime, Number(v), r),
    'delay.feedback': (v, r) => param(delay.feedback, Number(v), r),
    'delay.mix': (v, r) => param(delay.wet, Number(v), r),
    'out.level': (v, r) => param(master.volume, Number(v), r),
  };

  const knob = (key: string, v: number | string, ramp = 0): void => {
    const f = setters[key];
    if (f) return f(v, ramp);
    if (CV_KEYS.some((k) => k === key)) {
      amount[key] = Number(v);
      setAmount(key, ramp);
    }
  };
  for (const [k, v] of Object.entries(defaultKnobs())) knob(k, v);

  return {
    out,
    setPatch(patch) {
      const want = new Map(resolve(patch).map((l) => [`${l.src}>${l.dst}`, l]));
      for (const [id, l] of links) {
        if (want.has(id)) continue;
        source[l.src as ModuleId]!.disconnect(dest[l.dst]!);
        links.delete(id);
      }
      for (const [id, l] of want) {
        if (links.has(id)) continue;
        source[l.src as ModuleId]!.connect(dest[l.dst]!);
        links.set(id, l);
      }
      load = cvLoad(patch);
      for (const k of CV_KEYS) setAmount(k, 0.02);
    },
    knob,
    pitch(midi, time, glide = 0) {
      note = midi;
      retune(time, glide);
    },
    gate(on, time) {
      if (on) env.triggerAttack(time);
      else env.triggerRelease(time);
    },
    tap(id, into) {
      const w = wave[id];
      if (!w) return false;
      into.set(w.getValue() as Float32Array);
      return true;
    },
    dispose() {
      for (const w of Object.values(wave)) w.dispose();
      // Started sources are stopped first: a disposed Noise would keep its looping buffer running.
      for (const s of [vco1, vco2, noise, lfo]) {
        try {
          s.stop();
        } catch {
          /* the context already ended */
        }
      }
      for (const n of [vco1, vco2, noise, lfo, env, vcf, vca, delay, clip, delayOut, master, out, ...Object.values(mult)]) n.dispose();
    },
  };
}
