// Spectrum maths shared by cards and the live view: an FFT like the AnalyserNode's, and bands

/** What a showcase hears: the same shape whether it comes from a live analyser or a card's render. */
export interface Ears {
  /** The latest 1024 samples, mono. */
  waveform(): Float32Array;
  /** 1024 bins of dB, as Tone.FFT.getValue() reports them (bin k is k × sampleRate / 2048 Hz). */
  spectrum(): Float32Array;
  /** RMS of the current waveform, 0..1. */
  level(): number;
  readonly sampleRate: number;
}

const windows = new Map<number, Float32Array>();

/** The Blackman window the AnalyserNode uses, cached per length. */
function blackman(n: number): Float32Array {
  let w = windows.get(n);
  if (w) return w;
  w = new Float32Array(n);
  for (let i = 0; i < n; i++) w[i] = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / n) + 0.08 * Math.cos((4 * Math.PI * i) / n);
  windows.set(n, w);
  return w;
}

/**
 * Amplitude of each bin of `samples` (length a power of two), windowed, divided by the length
 * the way the AnalyserNode scales it. Writes samples.length / 2 values into `out`.
 */
export function fftMagnitudes(samples: Float32Array, out: Float32Array): Float32Array {
  const n = samples.length;
  const win = blackman(n);
  const re = new Float32Array(n);
  const im = new Float32Array(n);
  // Bit-reversed copy, windowed.
  for (let i = 0, j = 0; i < n; i++) {
    re[j] = samples[i]! * win[i]!;
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < half; k++) {
        const c = Math.cos(step * k);
        const s = Math.sin(step * k);
        const a = start + k;
        const b = a + half;
        const tr = re[b]! * c - im[b]! * s;
        const ti = re[b]! * s + im[b]! * c;
        re[b] = re[a]! - tr;
        im[b] = im[a]! - ti;
        re[a] = re[a]! + tr;
        im[a] = im[a]! + ti;
      }
    }
  }
  for (let k = 0; k < n / 2; k++) out[k] = Math.hypot(re[k]!, im[k]!) / n;
  return out;
}

/** dB of each bin of `samples`, as Tone.FFT (unsmoothed). */
export function fftDb(samples: Float32Array, out: Float32Array): Float32Array {
  fftMagnitudes(samples, out);
  for (let k = 0; k < out.length; k++) out[k] = 20 * Math.log10(out[k]!);
  return out;
}

/** A running spectrum smoothed between calls like the AnalyserNode's smoothingTimeConstant. */
export function smoothedSpectrum(bins: number, smoothing = 0.8): (samples: Float32Array) => Float32Array {
  const mag = new Float32Array(bins);
  const held = new Float32Array(bins);
  const db = new Float32Array(bins);
  return (samples) => {
    fftMagnitudes(samples, mag);
    for (let k = 0; k < bins; k++) {
      held[k] = smoothing * held[k]! + (1 - smoothing) * mag[k]!;
      db[k] = 20 * Math.log10(held[k]!);
    }
    return db;
  };
}

/** RMS of a window of samples. */
export function rms(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i]! * samples[i]!;
  return samples.length ? Math.sqrt(sum / samples.length) : 0;
}

/**
 * `n` log-spaced bands from `lo` to `hi` Hz, each the loudest bin in it mapped from −90..−10 dB
 * to 0..1. Bin frequencies come from the ears' sample rate, so a 22050 Hz card and a 48 kHz page
 * put the same sound in the same bands. Pass `out` to reuse an array each frame.
 */
export function bands(ears: Ears, n: number, lo = 40, hi = 12000, out = new Float32Array(n)): Float32Array {
  const spec = ears.spectrum();
  const hzPerBin = ears.sampleRate / (spec.length * 2);
  const top = Math.min(hi, ears.sampleRate / 2);
  for (let i = 0; i < n; i++) {
    const f0 = lo * (top / lo) ** (i / n);
    const f1 = lo * (top / lo) ** ((i + 1) / n);
    const b0 = Math.min(spec.length - 1, Math.floor(f0 / hzPerBin));
    const b1 = Math.min(spec.length - 1, Math.max(b0, Math.floor(f1 / hzPerBin)));
    let db = -Infinity;
    for (let b = b0; b <= b1; b++) db = Math.max(db, spec[b]!);
    out[i] = Math.min(1, Math.max(0, (db + 90) / 80));
  }
  return out;
}
