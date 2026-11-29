// charming example: Noise lo and hi: a wandering blob
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Noise lo and hi: a wandering blob",
  summary:
    "cm.noise(lo, hi) returns values already in the range you want, so no scale is needed to turn them into pixels, radii or hues. Four noise functions with different seeds and ranges drive one circle's x, y, radius and hue as time passes the same coordinate to all of them, and a faint trail shows the path.",
  section: "Noise",
  tags: ["cm.noise", "lo", "hi", "seed"],
  docs: ["repo/docs/noise.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
