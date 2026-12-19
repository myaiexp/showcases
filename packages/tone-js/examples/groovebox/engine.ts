// Groovebox engine: six voices, channel strips, echo and reverb buses, a 16-step Sequence
import * as Tone from 'tone';
import { bpmOf, cutoffOf, swingOf, TRACKS, type MacroId } from './data.ts';
import { bassMidi, STEPS } from './pattern.ts';

export interface Strip {
  /** dB */
  vol?: number;
  mute?: boolean;
  solo?: boolean;
}

export interface Engine {
  /** The master Limiter: tap it for ears. */
  readonly out: Tone.Limiter;
  /** Set by the stepper: called with each step's audio time. */
  onStep: ((time: number, step: number) => void) | null;
  /** Fires a track at `time`; `degree` matters for the bass. */
  hit(track: number, time: number, vel: number, degree: number): void;
  /** Moves a macro to position `n` (0..1), at `time` with a ramp when given (cards script sweeps). */
  macro(id: MacroId, n: number, o?: { at?: number; ramp?: number }): void;
  strip(track: number, s: Strip): void;
  start(time?: number): void;
  stop(time?: number): void;
  dispose(): void;
}

const hatFreq = 320;

export async function build(): Promise<Engine> {
  const transport = Tone.getTransport();
  transport.swingSubdivision = '16n';
  // A step at 120 bpm, in seconds; the tempo macro keeps it current so gates never outlast a step.
  let stepLen = 0.125;

  const out = new Tone.Limiter(-1).toDestination();
  const master = new Tone.Gain(0.9).connect(out);

  // Buses: echo (dotted eighth) and reverb, each with a return level the macros move.
  const delay = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.4, wet: 1 });
  const verb = new Tone.Reverb({ decay: 1.8, preDelay: 0.01, wet: 1 });
  await verb.ready;
  const echoBus = new Tone.Gain(1).connect(delay);
  const verbBus = new Tone.Gain(1).connect(verb);
  const echoReturn = new Tone.Gain(0).connect(master);
  const verbReturn = new Tone.Gain(0).connect(master);
  delay.connect(echoReturn);
  verb.connect(verbReturn);

  // One strip per track: Channel (volume, mute, solo) into the master and two send Gains.
  const channels = TRACKS.map((t) => new Tone.Channel({ volume: t.vol }).connect(master));
  const sends = TRACKS.flatMap((t, i) => {
    const e = new Tone.Gain(t.echo);
    const r = new Tone.Gain(t.verb);
    channels[i]!.connect(e);
    channels[i]!.connect(r);
    e.connect(echoBus);
    r.connect(verbBus);
    return [e, r];
  });

  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.045,
    octaves: 6,
    envelope: { attack: 0.001, decay: 0.34, sustain: 0, release: 0.3 },
  }).connect(channels[0]!);

  const snareBand = new Tone.Filter(1900, 'bandpass', -12).connect(channels[1]!);
  snareBand.Q.value = 0.9;
  const snare = new Tone.NoiseSynth({ envelope: { attack: 0.001, decay: 0.17, sustain: 0, release: 0.05 } }).connect(snareBand);
  const snareBody = new Tone.MembraneSynth({
    pitchDecay: 0.02,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.05 },
    volume: -10,
  }).connect(channels[1]!);

  const clapBand = new Tone.Filter(1250, 'bandpass', -12).connect(channels[2]!);
  clapBand.Q.value = 1.3;
  const clap = new Tone.NoiseSynth({ envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.08 } }).connect(clapBand);

  const hat = (decay: number, release: number, freq: number, track: number) =>
    new Tone.MetalSynth({
      envelope: { attack: 0.001, decay, release },
      harmonicity: 5.1,
      modulationIndex: 30,
      resonance: freq,
      octaves: 1.4,
      volume: -16,
    }).connect(channels[track]!);
  const chat = hat(0.045, 0.02, 4200, 3);
  const ohat = hat(0.28, 0.2, 3800, 4);

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.004, decay: 0.2, sustain: 0.35, release: 0.08 },
    filter: { Q: 4, type: 'lowpass', rolloff: -24 },
    filterEnvelope: { attack: 0.004, decay: 0.16, sustain: 0.2, release: 0.1, baseFrequency: 220, octaves: 2.6 },
  });
  const drive = new Tone.Distortion({ distortion: 0.3, wet: 1 });
  const cutoff = new Tone.Filter(cutoffOf(0.55), 'lowpass', -24);
  cutoff.Q.value = 5;
  bass.chain(drive, cutoff, channels[5]!);

  // 16 steps on the Transport, one 16th apart; the loop is one bar.
  const steps = Array.from({ length: STEPS }, (_, i) => i);
  const engine: Engine = {
    out,
    onStep: null,
    hit(track, time, vel, degree) {
      switch (track) {
        case 0:
          kick.triggerAttackRelease('C1', 0.08, time, vel);
          break;
        case 1:
          snare.triggerAttackRelease(0.05, time, vel);
          snareBody.triggerAttackRelease('G2', 0.05, time, vel);
          break;
        case 2:
          for (let i = 0; i < 3; i++) clap.triggerAttackRelease(0.008, time + i * 0.012, vel * (i === 2 ? 1 : 0.7));
          break;
        case 3:
          ohat.triggerRelease(time);
          chat.triggerAttackRelease(hatFreq, 0.03, time, vel);
          break;
        case 4:
          ohat.triggerAttackRelease(hatFreq, stepLen * 0.9, time, vel);
          break;
        default:
          bass.triggerAttackRelease(Tone.Frequency(bassMidi(degree), 'midi').toFrequency(), stepLen * 0.8, time, vel);
      }
    },
    macro(id, n, o = {}) {
      const ramp = o.ramp ?? 0.04;
      const at = o.at;
      switch (id) {
        case 'tempo': {
          const bpm = bpmOf(n);
          stepLen = 15 / bpm;
          transport.bpm.rampTo(bpm, ramp, at);
          delay.delayTime.rampTo((60 / bpm) * 0.75, ramp, at);
          break;
        }
        case 'swing':
          transport.swing = swingOf(n);
          break;
        case 'cutoff':
          cutoff.frequency.exponentialRampTo(cutoffOf(n), ramp, at);
          break;
        case 'drive':
          drive.distortion = n * 0.9;
          break;
        case 'space':
          verbReturn.gain.rampTo(n * 1.1, ramp, at);
          break;
        case 'echo':
          echoReturn.gain.rampTo(n * 0.9, ramp, at);
          delay.feedback.rampTo(0.3 + n * 0.3, ramp, at);
          break;
      }
    },
    strip(track, s) {
      const c = channels[track]!;
      if (s.vol !== undefined) c.volume.rampTo(s.vol, 0.03);
      if (s.mute !== undefined) c.mute = s.mute;
      if (s.solo !== undefined) c.solo = s.solo;
    },
    start(time) {
      transport.start(time);
    },
    stop(time) {
      transport.stop(time);
    },
    dispose() {
      seq.dispose();
      for (const n of [kick, snare, snareBody, clap, chat, ohat, bass, drive, cutoff, snareBand, clapBand, delay, verb]) n.dispose();
      for (const n of [...sends, ...channels, echoBus, verbBus, echoReturn, verbReturn, master, out]) n.dispose();
    },
  };
  const seq = new Tone.Sequence((time, i) => engine.onStep?.(time, i), steps, '16n').start(0);
  return engine;
}
