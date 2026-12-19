// The recording the field is made from: a bowed chord pad, bell melody and plucked roots, rendered in code
import * as Tone from 'tone';
import { renderOffline } from '../../shared/render.ts';
import { CHORDS, MELODY } from './data.ts';
import { finish, SOURCE_SECONDS } from './grains.ts';

/**
 * Renders the 8 s phrase offline at `rate` (never inside a showcase's build: renderOffline waits for the queue
 * it would be running in). Resolves the finished two-channel recording, or null when `signal` aborted first.
 */
export async function renderRecording(signal: AbortSignal, rate: number): Promise<Float32Array[] | null> {
  const nodes: Tone.ToneAudioNode[] = [];
  let out;
  try {
    out = await renderOffline(
      async () => {
        const reverb = new Tone.Reverb({ decay: 2.6, preDelay: 0.015, wet: 0.3 }).toDestination();
        const chorus = new Tone.Chorus({ frequency: 0.7, delayTime: 3.2, depth: 0.6, wet: 0.5 }).start();
        const swell = new Tone.Filter({ type: 'lowpass', frequency: 600, Q: 0.7 });
        const pad = new Tone.PolySynth(Tone.Synth, {
          volume: -17,
          oscillator: { type: 'fatsawtooth', count: 3, spread: 22 } as Tone.SynthOptions['oscillator'],
          envelope: { attack: 0.9, decay: 0.3, sustain: 0.85, release: 1.4 },
        });
        pad.chain(swell, chorus, reverb);
        const bell = new Tone.Synth({
          volume: -11,
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.004, decay: 0.9, sustain: 0, release: 0.5 },
        });
        bell.toDestination();
        bell.connect(reverb);
        const root = new Tone.PluckSynth({ volume: -4, attackNoise: 1.2, dampening: 2600, resonance: 0.96 });
        root.toDestination();
        const breath = new Tone.NoiseSynth({
          volume: -34,
          noise: { type: 'pink' },
          envelope: { attack: 0.5, decay: 0.8, sustain: 0, release: 0.4 },
        });
        const band = new Tone.Filter({ type: 'bandpass', frequency: 2600, Q: 0.8 });
        breath.chain(band, reverb);
        nodes.push(reverb, chorus, swell, pad, bell, root, breath, band);
        await reverb.ready;

        for (const c of CHORDS) {
          const t = c.at + 0.02;
          pad.triggerAttackRelease(c.notes, 2.1, t, 0.8);
          swell.frequency.setValueAtTime(600, t);
          swell.frequency.linearRampToValueAtTime(1900, t + 1.4);
          root.triggerAttack(c.root, t);
          root.triggerAttack(c.root, t + 1);
          breath.triggerAttackRelease(0.9, t);
        }
        for (const n of MELODY) bell.triggerAttackRelease(n.note, n.dur, n.at + 0.02, n.vel);
      },
      SOURCE_SECONDS,
      2,
      signal,
      rate,
    );
  } finally {
    for (const n of nodes) n.dispose();
  }
  return out && !signal.aborted ? finish(out.channels, out.sampleRate) : null;
}
