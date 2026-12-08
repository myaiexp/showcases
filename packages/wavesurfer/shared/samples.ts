// Sample recordings synthesized in code as WAV, so nothing is fetched
//
// Each clip is built once per page and cached; `stage.audio(name)` hands an example a blob: URL
// for it (revoked on cleanup), and `samplePcm(name)` gives the raw channels for examples that
// compute peaks themselves.

export type SampleName = 'beat' | 'melody' | 'voice' | 'stereo' | 'sweep' | 'song';

export const RATE = 22050;

export interface SampleInfo {
  title: string;
  seconds: number;
  channels: 1 | 2;
  /** What can be heard (and seen in the waveform). */
  about: string;
}

export const SAMPLES: Record<SampleName, SampleInfo> = {
  beat: { title: 'Drum loop', seconds: 8, channels: 1, about: '120 bpm: kick on 1 and 3, snare on 2 and 4, eighth-note hats' },
  melody: { title: 'Plucked melody', seconds: 8, channels: 1, about: 'sixteen plucked notes, one every half second' },
  voice: { title: 'Spoken phrases', seconds: 12, channels: 1, about: 'five voice-like phrases of syllables, with pauses between' },
  stereo: { title: 'Stereo split', seconds: 8, channels: 2, about: 'bass pulses on the left, a high melody on the right' },
  sweep: { title: 'Sweeps and chords', seconds: 8, channels: 1, about: 'a rising chirp, three chord stabs, a falling chirp, a noise burst' },
  song: { title: 'Little song', seconds: 48, channels: 1, about: 'intro, verse, chorus, break, chorus, outro: eight seconds each' },
};

/** Deterministic noise, so every visit draws the same waveform. */
function noise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
}

const TAU = Math.PI * 2;
const midi = (n: number): number => 440 * 2 ** ((n - 69) / 12);

/** Adds a decaying sine drum (kick or tom) at `at` seconds. */
function kick(out: Float32Array, at: number, gain = 0.9): void {
  const start = Math.round(at * RATE);
  const len = Math.round(0.35 * RATE);
  let phase = 0;
  for (let i = 0; i < len && start + i < out.length; i++) {
    const t = i / RATE;
    phase += (TAU * (45 + 110 * Math.exp(-t * 30))) / RATE;
    out[start + i]! += Math.sin(phase) * Math.exp(-t * 9) * gain;
  }
}

/** Adds a noise hit (snare or hat) with its own decay and brightness. */
function hit(out: Float32Array, at: number, rnd: () => number, decay: number, gain: number, bright: number): void {
  const start = Math.round(at * RATE);
  const len = Math.round((5 / decay) * RATE);
  let lp = 0;
  for (let i = 0; i < len && start + i < out.length; i++) {
    const n = rnd();
    lp += (n - lp) * bright;
    const tone = bright < 0.5 ? Math.sin((TAU * 190 * i) / RATE) * 0.4 : 0;
    out[start + i]! += (bright < 0.5 ? lp + tone : n - lp) * Math.exp((-i / RATE) * decay) * gain;
  }
}

/** Adds a plucked note: a few harmonics with a fast attack and an exponential tail. */
function pluck(out: Float32Array, at: number, freq: number, dur: number, gain: number, decay = 5): void {
  const start = Math.round(at * RATE);
  const len = Math.round(dur * RATE);
  for (let i = 0; i < len && start + i < out.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, i / 120) * Math.exp(-t * decay);
    const v = Math.sin(TAU * freq * t) + 0.4 * Math.sin(TAU * 2 * freq * t) + 0.15 * Math.sin(TAU * 3 * freq * t);
    out[start + i]! += v * env * gain;
  }
}

/** Adds a soft sustained chord (a pad) with slow attack and release. */
function pad(out: Float32Array, at: number, notes: number[], dur: number, gain: number): void {
  const start = Math.round(at * RATE);
  const len = Math.round(dur * RATE);
  for (let i = 0; i < len && start + i < out.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.6, (dur - t) / 0.6);
    let v = 0;
    for (const n of notes) v += Math.sin(TAU * midi(n) * t) + 0.2 * Math.sin(TAU * midi(n) * 1.003 * 2 * t);
    out[start + i]! += (v / notes.length) * env * gain;
  }
}

function drums(out: Float32Array, from: number, bars: number, rnd: () => number, gain = 1): void {
  for (let beat = 0; beat < bars * 4; beat++) {
    const t = from + beat * 0.5;
    if (beat % 2 === 0) kick(out, t, 0.9 * gain);
    else hit(out, t, rnd, 18, 0.55 * gain, 0.35);
    hit(out, t, rnd, 70, 0.14 * gain, 0.9);
    hit(out, t + 0.25, rnd, 70, 0.1 * gain, 0.9);
  }
}

function beat(): Float32Array[] {
  const out = new Float32Array(8 * RATE);
  drums(out, 0, 4, noise(1));
  return [out];
}

const TUNE = [69, 72, 76, 74, 72, 69, 67, 69, 72, 76, 79, 77, 76, 72, 74, 69];

function melody(): Float32Array[] {
  const out = new Float32Array(8 * RATE);
  TUNE.forEach((n, i) => pluck(out, i * 0.5, midi(n), 0.5, 0.55 * (i % 4 === 0 ? 1 : 0.7)));
  return [out];
}

/** Voice-like syllables: a buzzy pitch through two vowel formants, shaped into phrases. */
function voice(): Float32Array[] {
  const out = new Float32Array(12 * RATE);
  const rnd = noise(7);
  const phrases = [
    [0.3, 1.9],
    [2.6, 4.6],
    [5.3, 6.4],
    [7.2, 9.4],
    [10.0, 11.5],
  ];
  const vowels = [
    [730, 1090],
    [270, 2290],
    [530, 1840],
    [300, 870],
    [660, 1720],
  ];
  let phase = 0;
  const bp = (f: number) => ({ f, y1: 0, y2: 0 });
  const formants = [bp(700), bp(1200)];
  for (const [a, b] of phrases) {
    const syll = 0.18 + rnd() * 0.04;
    for (let i = Math.round(a! * RATE); i < Math.round(b! * RATE); i++) {
      const t = i / RATE - a!;
      const k = Math.floor(t / syll);
      const v = vowels[(k + Math.floor(a!)) % vowels.length]!;
      const within = (t % syll) / syll;
      const env = Math.sin(Math.PI * within) ** 0.6 * Math.min(1, (b! - a! - t) / 0.15, t / 0.05);
      const pitch = 140 + 25 * Math.sin(t * 2.1) - 20 * (t / (b! - a!));
      phase += pitch / RATE;
      const src = (phase % 1) * 2 - 1 + rnd() * 0.15;
      let y = 0;
      formants.forEach((fm, j) => {
        const w = (TAU * v[j]!) / RATE;
        const r = 0.97;
        const yn = src * (1 - r) * 4 + 2 * r * Math.cos(w) * fm.y1 - r * r * fm.y2;
        fm.y2 = fm.y1;
        fm.y1 = yn;
        y += yn * (j === 0 ? 1 : 0.6);
      });
      out[i] = y * env * 0.5;
    }
  }
  return [out];
}

function stereo(): Float32Array[] {
  const left = new Float32Array(8 * RATE);
  const right = new Float32Array(8 * RATE);
  for (let i = 0; i < 16; i++) pluck(left, i * 0.5, midi(i % 4 === 3 ? 38 : 33), 0.45, 0.9, 7);
  for (let i = 0; i < 32; i++) pluck(right, 0.25 + i * 0.25, midi(TUNE[i % 16]! + 12), 0.2, i % 8 < 4 ? 0.5 : 0.25, 14);
  return [left, right];
}

function sweep(): Float32Array[] {
  const out = new Float32Array(8 * RATE);
  const rnd = noise(3);
  let phase = 0;
  for (let i = 0; i < 2 * RATE; i++) {
    const t = i / RATE;
    phase += (TAU * (120 * 2 ** (t * 2.8))) / RATE;
    out[i] = Math.sin(phase) * 0.6 * Math.min(1, t / 0.05, (2 - t) / 0.05);
  }
  [[57, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67]].forEach((c, k) => pad(out, 2.2 + k * 0.9, c, 0.8, 0.8));
  phase = 0;
  for (let i = 0; i < 2 * RATE; i++) {
    const t = i / RATE;
    phase += (TAU * (3200 * 2 ** (-t * 2.5))) / RATE;
    out[5 * RATE + i] = Math.sin(phase) * 0.5 * Math.min(1, t / 0.05, (2 - t) / 0.05);
  }
  hit(out, 7.1, rnd, 6, 0.5, 0.9);
  return [out];
}

function song(): Float32Array[] {
  const out = new Float32Array(48 * RATE);
  const rnd = noise(11);
  const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
  const sections = ['intro', 'verse', 'chorus', 'break', 'chorus', 'outro'];
  sections.forEach((name, s) => {
    const at = s * 8;
    chords.forEach((c, k) => pad(out, at + k * 2, c, 2, name === 'chorus' ? 0.35 : 0.25));
    if (name === 'verse' || name === 'chorus') drums(out, at, 4, rnd, name === 'chorus' ? 1 : 0.6);
    if (name === 'chorus') TUNE.forEach((n, i) => pluck(out, at + i * 0.5, midi(n + 12), 0.5, 0.35));
    if (name === 'verse') for (let i = 0; i < 8; i++) pluck(out, at + i, midi(chords[i >> 1]![0]! - 12), 0.9, 0.7, 4);
    if (name === 'break') for (let i = 0; i < 4; i++) pluck(out, at + i * 2, midi(TUNE[i]!), 1.6, 0.3, 2);
    if (name === 'outro') for (let i = 0; i < out.length - at * RATE; i++) out[at * RATE + i]! *= 1 - i / (8 * RATE);
  });
  return [out];
}

const BUILD: Record<SampleName, () => Float32Array[]> = { beat, melody, voice, stereo, sweep, song };
const pcmCache = new Map<SampleName, Float32Array[]>();
const wavCache = new Map<SampleName, Blob>();

/** The clip's channels as floats in -1..1 at `RATE` Hz. Shared by the page: do not modify. */
export function samplePcm(name: SampleName): Float32Array[] {
  let pcm = pcmCache.get(name);
  if (!pcm) {
    pcm = BUILD[name]();
    let peak = 0;
    for (const ch of pcm) for (const v of ch) peak = Math.max(peak, Math.abs(v));
    for (const ch of pcm) for (let i = 0; i < ch.length; i++) ch[i]! *= 0.9 / (peak || 1);
    pcmCache.set(name, pcm);
  }
  return pcm;
}

/** The clip as a 16-bit PCM WAV file. */
export function sampleBlob(name: SampleName): Blob {
  let blob = wavCache.get(name);
  if (!blob) {
    blob = encodeWav(samplePcm(name), RATE);
    wavCache.set(name, blob);
  }
  return blob;
}

/** Packs float channels into a 16-bit PCM WAV Blob. */
export function encodeWav(channels: Float32Array[], rate: number): Blob {
  const n = channels[0]!.length;
  const ch = channels.length;
  const bytes = new ArrayBuffer(44 + n * ch * 2);
  const dv = new DataView(bytes);
  const text = (at: number, s: string): void => [...s].forEach((c, i) => dv.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  dv.setUint32(4, 36 + n * ch * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, ch, true);
  dv.setUint32(24, rate, true);
  dv.setUint32(28, rate * ch * 2, true);
  dv.setUint16(32, ch * 2, true);
  dv.setUint16(34, 16, true);
  text(36, 'data');
  dv.setUint32(40, n * ch * 2, true);
  let at = 44;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < ch; c++) {
      const v = Math.max(-1, Math.min(1, channels[c]![i]!));
      dv.setInt16(at, Math.round(v * 32767), true);
      at += 2;
    }
  }
  return new Blob([bytes], { type: 'audio/wav' });
}
