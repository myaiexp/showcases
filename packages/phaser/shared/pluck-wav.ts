// Synthesises sounds in code: a plucked note and a looping arpeggio, returned as WAV bytes for sound.decodeAudio
import { wavBytes } from '@/assets/wav.ts';

const RATE = 22050;

function addNote(out: Float32Array, start: number, freq: number, secs: number, gain: number): void {
  const len = Math.floor(secs * RATE);
  for (let i = 0; i < len && start + i < out.length; i++) {
    const t = i / RATE;
    const env = Math.exp(-t * 7) * Math.min(1, t * 400);
    const tone = Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(4 * Math.PI * freq * t) + 0.15 * Math.sin(6 * Math.PI * freq * t);
    out[start + i] = (out[start + i] ?? 0) + tone * env * gain;
  }
}

/** One plucked C4 (261.63 Hz), 0.9 s. */
export function pluckWav(): ArrayBuffer {
  const out = new Float32Array(Math.floor(0.9 * RATE));
  addNote(out, 0, 261.63, 0.9, 0.5);
  return wavBytes([out], RATE).buffer;
}

/** A 2.4 s loop of eight arpeggio notes; the notes are in `ARP` as semitones above C4. */
export const ARP = [0, 4, 7, 12, 7, 4, 0, -5];
export function loopWav(): ArrayBuffer {
  const step = 0.3;
  const out = new Float32Array(Math.floor(ARP.length * step * RATE));
  ARP.forEach((semi, i) => addNote(out, Math.floor(i * step * RATE), 261.63 * 2 ** (semi / 12), 0.45, 0.4));
  return wavBytes([out], RATE).buffer;
}
