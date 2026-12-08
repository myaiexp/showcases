// Sample sounds written in code as WAV data URIs (sample data only)

const RATE = 22050;

/** Packs mono samples in -1..1 into a 16-bit PCM WAV and returns it as a data: URI. */
export function wavDataUri(samples: Float32Array, rate = RATE): string {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

/** Renders `seconds` of sound from fn(t) (t in seconds), the shape of every sample below. */
export function render(seconds: number, fn: (t: number) => number, rate = RATE): Float32Array {
  const out = new Float32Array(Math.floor(seconds * rate));
  for (let i = 0; i < out.length; i++) out[i] = fn(i / rate);
  return out;
}

/** A decaying sine blip: a coin, a click, a menu tick. */
export const blip = (freq: number, seconds = 0.25): Float32Array =>
  render(seconds, (t) => Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 14) * 0.6);

/** A looping four-note arpeggio, exactly `seconds` long so the loop has no gap. */
export function arpeggio(seconds = 4): Float32Array {
  const notes = [220, 277.18, 329.63, 440, 329.63, 277.18, 220, 164.81];
  const step = seconds / notes.length;
  return render(seconds, (t) => {
    const i = Math.floor(t / step);
    const local = t - i * step;
    const f = notes[i % notes.length] as number;
    const env = Math.exp(-local * 5) * Math.min(1, local * 200);
    return (Math.sin(2 * Math.PI * f * t) * 0.4 + Math.sin(2 * Math.PI * f * 2 * t) * 0.12) * env;
  });
}

/** One file, three effects at known times: a blip at 0 s, a low thump at 0.5 s, a noise hit at 1 s. */
export function effectsSheet(): { samples: Float32Array; regions: Record<string, [number, number]> } {
  return {
    regions: { blip: [0, 400], thump: [500, 400], hiss: [1000, 400] },
    samples: render(1.5, (t) => {
      if (t < 0.4) return Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 12) * 0.6;
      if (t >= 0.5 && t < 0.9) {
        const u = t - 0.5;
        return Math.sin(2 * Math.PI * (120 - u * 150) * u) * Math.exp(-u * 8) * 0.8;
      }
      if (t >= 1 && t < 1.4) return (Math.random() * 2 - 1) * Math.exp(-(t - 1) * 9) * 0.5;
      return 0;
    }),
  };
}
