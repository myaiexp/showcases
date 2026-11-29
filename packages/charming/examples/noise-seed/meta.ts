// charming example: Noise seeds: same seed, same curve
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Noise seeds: same seed, same curve",
  summary:
    "Two noise functions with the same seed return the same values, a different seed gives a different curve, and fractional seeds are truncated, so 1.2 and 1.9 are seed 1. Four curves scroll past: seed 1, a separately created seed 1.2, seed 1.9, and seed 2, and the first three trace the identical line.",
  section: "Noise",
  tags: ["cm.noise", "seed"],
  docs: ["repo/docs/noise.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
