// Sample data: a short arpeggio rendered to a 16-bit mono WAV in code, so no audio file is ever loaded
const RATE = 22050;
const NOTES = [220, 277.18, 329.63, 440, 329.63, 277.18, 246.94, 329.63]; // A minor-ish, 0.5 s each

/** Renders the arpeggio and returns it as a WAV Blob (4 seconds). */
export function makeArpeggioWav(): Blob {
  const per = RATE / 2;
  const samples = new Int16Array(per * NOTES.length);
  NOTES.forEach((f, n) => {
    for (let i = 0; i < per; i++) {
      const t = i / RATE;
      const env = Math.min(1, i / 300) * Math.exp(-t * 5.5); // quick attack, plucked decay
      const v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.15 * Math.sin(6 * Math.PI * f * t);
      samples[n * per + i] = Math.round(v * env * 0.45 * 32767);
    }
  });
  const bytes = new ArrayBuffer(44 + samples.length * 2);
  const dv = new DataView(bytes);
  const text = (at: number, s: string): void => [...s].forEach((c, i) => dv.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  dv.setUint32(4, 36 + samples.length * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  dv.setUint32(16, 16, true); // fmt chunk size
  dv.setUint16(20, 1, true); // PCM
  dv.setUint16(22, 1, true); // mono
  dv.setUint32(24, RATE, true);
  dv.setUint32(28, RATE * 2, true); // byte rate
  dv.setUint16(32, 2, true); // block align
  dv.setUint16(34, 16, true); // bits per sample
  text(36, 'data');
  dv.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => dv.setInt16(44 + i * 2, s, true));
  return new Blob([bytes], { type: 'audio/wav' });
}
