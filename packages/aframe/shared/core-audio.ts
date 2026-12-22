// Core API / Guides helper: a sound made in code, as a WAV blob: URL
import { wavUrl } from './comp-audio.ts';

/** A soft looping rumble, like the guide's background noise. */
export function rumbleUrl(): string {
  let low = 0;
  return wavUrl(2, (t) => {
    low += (Math.random() * 2 - 1 - low) * 0.05;
    return low * 0.8 * (0.7 + 0.3 * Math.sin(t * Math.PI * 2));
  });
}
