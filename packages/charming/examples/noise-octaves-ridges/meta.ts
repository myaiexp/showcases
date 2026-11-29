// charming example: Noise octaves: ridgeline terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Noise octaves: ridgeline terrain",
  summary:
    "Each octave adds a finer layer of noise on top of the last, so octaves sets how much detail a curve has. A stack of ridgelines is sampled in two noise dimensions, one row per second coordinate, and every ridge is a filled polygon that hides the row behind it. The octave count steps from 1 (rolling hills) to 8 (rough crags).",
  section: "Noise",
  tags: ["cm.noise", "octaves", "seed", "cm.polygon", "cm.line"],
  docs: ["repo/docs/noise.md", "repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
