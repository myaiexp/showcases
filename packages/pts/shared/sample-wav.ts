// Sample data: a short arpeggio rendered to a 16-bit mono WAV in code, so no audio file is ever loaded
import { wavBlob } from '@/assets/wav.ts';

const RATE = 22050;
const NOTES = [220, 277.18, 329.63, 440, 329.63, 277.18, 246.94, 329.63]; // A minor-ish, 0.5 s each

/** Renders the arpeggio and returns it as a WAV Blob (4 seconds). */
export function makeArpeggioWav(): Blob {
  const per = RATE / 2;
  const samples = new Float32Array(per * NOTES.length);
  NOTES.forEach((f, n) => {
    for (let i = 0; i < per; i++) {
      const t = i / RATE;
      const env = Math.min(1, i / 300) * Math.exp(-t * 5.5); // quick attack, plucked decay
      const v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.15 * Math.sin(6 * Math.PI * f * t);
      samples[n * per + i] = v * env * 0.45;
    }
  });
  return wavBlob([samples], RATE);
}
