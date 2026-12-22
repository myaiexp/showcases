// Audio synthesised in code for the Media examples: WAV data: URLs, nothing downloaded
//
// `wav('pad', 6)` returns a mono 22.05 kHz 16-bit WAV as a data: URL, ready for `files`
// (`'assets/bed.wav': wav('pad', 6)`). The sounds are deterministic sums of sines.

import { dataUrl } from '@/assets/data-url.ts';
import { wavBytes } from '@/assets/wav.ts';

export type Sound =
  /** A slow A-minor-seventh chord with a swell. */
  | 'pad'
  /** A bright pentatonic arpeggio, eight notes a second. */
  | 'arp'
  /** Speech-like bursts of a wobbling tone from 2 s to 4 s: a stand-in voice-over. */
  | 'voice';

const RATE = 22050;

const PENTA = [440, 523.25, 587.33, 659.25, 783.99, 880];

function sample(kind: Sound, t: number, len: number): number {
  if (kind === 'pad') {
    const swell = 0.55 + 0.45 * Math.sin((t / len) * Math.PI * 2 - Math.PI / 2);
    let v = 0;
    for (const [i, f] of [220, 261.63, 329.63, 392].entries()) {
      v += Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * (f * 1.004) * t + i);
    }
    return 0.14 * v * swell;
  }
  if (kind === 'arp') {
    const step = Math.floor(t * 8);
    const f = PENTA[(step * 3 + (step >> 2)) % PENTA.length]!;
    const local = t * 8 - step;
    const env = Math.exp(-local * 5);
    return 0.35 * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2 * t));
  }
  // voice: syllable-like bursts between 2 s and 4 s
  if (t < 2 || t > 4) return 0;
  const syl = (t - 2) * 4.5;
  const env = Math.pow(Math.max(0, Math.sin((syl % 1) * Math.PI)), 0.6) * (Math.floor(syl) % 5 === 4 ? 0 : 1);
  const f = 150 + 40 * Math.sin(syl * 1.7);
  return 0.4 * env * (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 3 * t) + 0.25 * Math.sin(2 * Math.PI * f * 5 * t)) / 1.75;
}

/** A WAV of `seconds`, as a data: URL. */
export function wav(kind: Sound, seconds: number): string {
  const samples = Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => sample(kind, i / RATE, seconds));
  return dataUrl(wavBytes([samples], RATE), 'audio/wav');
}
