// Storm Jar audio: rain bed, wind with gusts, droplet pool, thunder pool, one reverb, a limiter
import * as Tone from 'tone';
import { DROP_NOTES } from './data.ts';
import {
  closeness,
  dropProbability,
  rainCutoff,
  rainDb,
  thunderCutoff,
  thunderDelay,
  thunderHold,
  thunderProbability,
  thunderVelocity,
  windDb,
  windDepth,
} from './weather.ts';

export const DROP_VOICES = 3;
export const THUNDER_VOICES = 3;
const THUNDER_BAR = 6; // seconds between the thunder Loop's chances

/** What the loops report, so a view can draw each droplet and bolt as it is heard. */
export interface Listener {
  drop(time: number, x: number): void;
  /** An automatic strike: `x` across the jar, `y` down the sky. */
  strike(time: number, x: number, y: number): void;
}

interface DropVoice {
  synth: Tone.PolySynth<Tone.MembraneSynth>;
  pan: Tone.Panner;
}
interface ThunderVoice {
  noise: Tone.Noise;
  sweep: Tone.Filter;
  fenv: Tone.FrequencyEnvelope;
  dark: Tone.Filter;
  amp: Tone.AmplitudeEnvelope;
  grit: Tone.Distortion;
}

export interface Engine {
  /** The master Limiter: what the ears tap. */
  readonly out: Tone.Limiter;
  /** Ramps the beds to intensity `i` (0..1) from audio `time`. */
  setIntensity(i: number, time: number, ramp?: number): void;
  /** Sets the loops' probabilities for intensity `i` (immediate; call inside the Transport for cards). */
  setOdds(i: number): void;
  /** One droplet at `time`, panned to where it lands (x 0..1 across the jar). */
  drop(time: number, x: number): void;
  /** A strike at `time` whose thunder arrives later and darker the farther it is (skyY 0..1). */
  thunder(time: number, skyY: number): void;
  listen(l: Listener | null): void;
  /** Schedules the Loops from Transport time 0; `auto` adds the thunder Loop. */
  run(auto: boolean): void;
  dispose(): void;
}

/** Creates every node the piece will ever use. Awaits the reverb's impulse. */
export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  const out = new Tone.Limiter(-1).toDestination();
  const reverb = new Tone.Reverb({ decay: 5.5, preDelay: 0.03, wet: 1 }).connect(out);
  const verbIn = new Tone.Gain(1).connect(reverb);
  try {
    await reverb.ready;
  } catch (err) {
    verbIn.dispose();
    reverb.dispose();
    out.dispose();
    throw err;
  }

  // Rain: pink noise, high-passed, low-passed by intensity.
  const rainSrc = new Tone.Noise('pink').start();
  const rainHp = new Tone.Filter({ type: 'highpass', frequency: 380, rolloff: -12 });
  const rainLp = new Tone.Filter({ type: 'lowpass', frequency: rainCutoff(0), rolloff: -12 });
  const rainVol = new Tone.Volume(rainDb(0));
  rainSrc.chain(rainHp, rainLp, rainVol, out);

  // Wind: brown noise swept by an AutoFilter, its level swelled by a slow gust LFO.
  const windSrc = new Tone.Noise('brown').start();
  const swell = new Tone.AutoFilter({ frequency: 0.13, baseFrequency: 160, octaves: 2.6, filter: { type: 'lowpass', Q: 2, rolloff: -12 } }).start();
  const gustGain = new Tone.Gain(0);
  const gust = new Tone.LFO({ frequency: 0.07, min: 0.1, max: 1, amplitude: windDepth(0) }).connect(gustGain.gain).start();
  const windVol = new Tone.Volume(windDb(0));
  windSrc.chain(swell, gustGain, windVol, out);

  // Droplets: small pool of polyphonic membrane synths, each on its own panner.
  const drops: DropVoice[] = Array.from({ length: DROP_VOICES }, () => {
    const synth = new Tone.PolySynth(Tone.MembraneSynth, {
      volume: -20,
      pitchDecay: 0.012,
      octaves: 1.4,
      envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.12 },
    });
    synth.maxPolyphony = 4;
    const pan = new Tone.Panner(0);
    synth.chain(pan, out);
    pan.connect(verbIn);
    return { synth, pan };
  });

  // Thunder: brown noise, a low-pass swept by a FrequencyEnvelope, a darkness filter, an amplitude envelope, grit.
  const bus = new Tone.Gain(1).connect(out);
  bus.connect(verbIn);
  const thunders: ThunderVoice[] = Array.from({ length: THUNDER_VOICES }, () => {
    const noise = new Tone.Noise('brown').start();
    const sweep = new Tone.Filter({ type: 'lowpass', frequency: 200, Q: 1, rolloff: -24 });
    const fenv = new Tone.FrequencyEnvelope({ attack: 0.05, decay: 1.4, sustain: 0.2, release: 2.5, baseFrequency: 90, octaves: 3.2, exponent: 2 });
    fenv.connect(sweep.frequency);
    const dark = new Tone.Filter({ type: 'lowpass', frequency: 600, rolloff: -12 });
    const amp = new Tone.AmplitudeEnvelope({ attack: 0.03, decay: 1.2, sustain: 0.35, release: 3 });
    const grit = new Tone.Distortion({ distortion: 0.35, wet: 0.5 });
    noise.chain(sweep, dark, amp, grit, bus);
    return { noise, sweep, fenv, dark, amp, grit };
  });
  bus.gain.value = 0.7;

  let dropAt = 0;
  let thunderAt = 0;
  let listener: Listener | null = null;

  const dropLoop = new Tone.Loop({
    interval: '16n',
    probability: dropProbability(0),
    callback: (time) => {
      const x = 0.06 + 0.88 * Math.random();
      engine.drop(time, x);
      listener?.drop(time, x);
    },
  });
  const thunderLoop = new Tone.Loop({
    interval: THUNDER_BAR,
    probability: thunderProbability(0),
    callback: (time) => {
      const x = 0.1 + 0.8 * Math.random();
      const y = 0.12 + 0.55 * Math.random();
      engine.thunder(time, y);
      listener?.strike(time, x, y);
    },
  });

  const engine: Engine = {
    out,
    setIntensity(i, time, ramp = 0.25) {
      rainVol.volume.rampTo(rainDb(i), ramp, time);
      rainLp.frequency.rampTo(rainCutoff(i), ramp, time);
      windVol.volume.rampTo(windDb(i), ramp, time);
      gust.amplitude.rampTo(windDepth(i), ramp, time);
      swell.frequency.rampTo(0.1 + 0.2 * i, ramp, time);
    },
    setOdds(i) {
      dropLoop.probability = dropProbability(i);
      thunderLoop.probability = thunderProbability(i);
    },
    drop(time, x) {
      const v = drops[dropAt++ % DROP_VOICES]!;
      v.pan.pan.setValueAtTime((x - 0.5) * 1.7, time);
      const note = DROP_NOTES[Math.floor(Math.random() * DROP_NOTES.length)]!;
      v.synth.triggerAttackRelease(note, 0.05, time, 0.35 + 0.5 * Math.random());
    },
    thunder(time, skyY) {
      const near = closeness(skyY);
      const at = time + thunderDelay(near);
      const hold = thunderHold(near);
      const v = thunders[thunderAt++ % THUNDER_VOICES]!;
      v.dark.frequency.setValueAtTime(thunderCutoff(near), at);
      v.fenv.triggerAttackRelease(hold, at);
      v.amp.triggerAttackRelease(hold, at, thunderVelocity(near));
    },
    listen(l) {
      listener = l;
    },
    run(auto) {
      dropLoop.start(0);
      if (auto) thunderLoop.start(0);
    },
    dispose() {
      dropLoop.dispose();
      thunderLoop.dispose();
      transport.cancel(0);
      for (const v of thunders) {
        v.noise.stop();
        for (const n of [v.noise, v.sweep, v.fenv, v.dark, v.amp, v.grit]) n.dispose();
      }
      for (const v of drops) {
        v.synth.dispose();
        v.pan.dispose();
      }
      rainSrc.stop();
      windSrc.stop();
      for (const n of [rainSrc, rainHp, rainLp, rainVol, windSrc, swell, gust, gustGain, windVol, bus, verbIn, reverb, out]) n.dispose();
    },
  };
  return engine;
}
