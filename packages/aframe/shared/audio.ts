// Sounds for the sound component and <a-sound>: WAV blob: URLs made in code, and rebuilding a sound's pool
import { wavBlob } from '@/assets/wav.ts';
import { seededParkMiller } from '@/random.ts';
import type { Entity } from './types.ts';

/**
 * The docs play `river.mp3` and `ticklelaugh.mp3`. Examples have no sound files, so each helper
 * here renders a short mono 16-bit WAV in memory and returns a `blob:` URL (made in the calling
 * realm, so call it from an example's `scene()`, `setup` or `run`). Put it in an `<audio id>` in
 * `<a-assets>` and point `sound="src: #id"` at it, as the docs' preloading section does.
 * Examples that use these set `audio: true` in meta.ts, so their gallery card never mounts.
 */

const RATE = 22050;

/** Renders `render(t)` (t in seconds, return -1..1) for `seconds` and wraps it as a WAV blob: URL. */
export function wavUrl(seconds: number, render: (t: number) => number, rate = RATE): string {
  const samples = Float32Array.from({ length: Math.floor(seconds * rate) }, (_, i) => render(i / rate));
  return URL.createObjectURL(wavBlob([samples], rate));
}

const TAU = Math.PI * 2;

/** A decaying bell: a note with two overtones. */
function bell(t: number, freq: number): number {
  const env = Math.exp(-t * 5);
  return env * (Math.sin(TAU * freq * t) + 0.4 * Math.sin(TAU * freq * 2.01 * t) + 0.2 * Math.sin(TAU * freq * 3.2 * t)) * 0.45;
}

export const sounds = {
  /** A 0.9 s bell with a rising two-note chime: a button or a click. */
  chime: () => wavUrl(0.9, (t) => (t < 0.2 ? bell(t, 660) : bell(t - 0.2, 880))),
  /** A 0.35 s falling blip: a laugh stand-in for "play when clicked". */
  blip: () => wavUrl(0.35, (t) => Math.sin(TAU * (900 - t * 1400) * t) * Math.exp(-t * 7) * 0.6),
  /** A 2 s looping pad: a slow chord with a gentle swell, steady enough to hear it move in space. */
  drone: () =>
    wavUrl(2, (t) => {
      const swell = 0.7 + 0.3 * Math.sin(TAU * t * 0.5);
      return swell * 0.25 * (Math.sin(TAU * 220 * t) + Math.sin(TAU * 277.18 * t) + Math.sin(TAU * 329.63 * t));
    }),
  /** A 1.5 s burst of smoothed noise: wind or running water, for the "river" examples. */
  river: () => {
    let a = 0;
    let b = 0;
    const rnd = seededParkMiller(7);
    return wavUrl(1.5, () => {
      const white = rnd() * 2 - 1;
      a += (white - a) * 0.12;
      b += (a - b) * 0.3;
      return b * 1.6;
    });
  },
  /** A 2 s soft looping rumble, like the background noise of the guide's basic scene. */
  rumble: () => {
    let low = 0;
    return wavUrl(2, (t) => {
      low += (Math.random() * 2 - 1 - low) * 0.05;
      return low * 0.8 * (0.7 + 0.3 * Math.sin(t * TAU));
    });
  },
};

/**
 * Changes `poolSize` or `positional` on an entity's sound. A-Frame reads both only while it builds the
 * pool, which it does when `src` changes (components/sound.js `update`), so setting them alone does
 * nothing. Clearing `src` and setting it again builds a new pool; sounds still ringing are cut.
 * Removing and re-adding the component would rebuild it too, but a sound still loading then calls back
 * into the destroyed component and throws.
 */
export function rebuildSound(el: Entity, change: { poolSize?: number; positional?: boolean }): void {
  const { src } = el.getAttribute('sound') as { src: string };
  el.setAttribute('sound', { ...change, src: '' });
  el.setAttribute('sound', 'src', src);
}
