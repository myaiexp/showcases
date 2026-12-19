// The card spectrum: an FFT that peaks where a sine is, and bands that read dB alike at any rate
import { describe, expect, it } from 'vitest';
import { bands, fftDb, rms, type Ears } from '../packages/tone-js/shared/fft.ts';

const sine = (n: number, bin: number): Float32Array =>
  Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * bin * i) / n));

const flatEars = (db: number, sampleRate = 22050): Ears => ({
  sampleRate,
  waveform: () => new Float32Array(1024),
  spectrum: () => new Float32Array(1024).fill(db),
  level: () => 0,
});

describe('fftDb', () => {
  it('peaks at the bin of a pure sine, far above distant bins', () => {
    const out = fftDb(sine(2048, 100), new Float32Array(1024));
    let peak = 0;
    for (let k = 1; k < out.length; k++) if (out[k]! > out[peak]!) peak = k;
    expect(Math.abs(peak - 100)).toBeLessThanOrEqual(1);
    expect(out[100]! - out[400]!).toBeGreaterThan(40);
    expect(out[100]! - out[20]!).toBeGreaterThan(40);
  });

  it('reads silence as nothing', () => {
    const out = fftDb(new Float32Array(2048), new Float32Array(1024));
    for (const v of out) expect(v < -150 || v === -Infinity).toBe(true);
  });
});

describe('bands', () => {
  it('maps −10 dB to full and −90 dB to empty', () => {
    for (const v of bands(flatEars(-10), 16)) expect(v).toBeCloseTo(1, 5);
    for (const v of bands(flatEars(-90), 16)) expect(v).toBeCloseTo(0, 5);
  });

  it('works at a 48 kHz page rate too', () => {
    expect(bands(flatEars(-50, 48000), 24).every((v) => Math.abs(v - 0.5) < 1e-6)).toBe(true);
  });
});

describe('rms', () => {
  it('is 1/√2 for a full-scale sine', () => {
    expect(rms(sine(2048, 8))).toBeCloseTo(Math.SQRT1_2, 3);
  });
});
