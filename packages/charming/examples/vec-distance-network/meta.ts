// charming example: dist and dist2 for neighbours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "dist and dist2 for neighbours",
  summary:
    "dist2 returns the squared distance, which is enough to ask whether two points are closer than a radius and skips the square root. Wandering points are tested pairwise with dist2, and only the pairs that pass get dist for a line whose opacity fades with the real distance.",
  section: "Vector",
  tags: ["vec.dist", "vec.dist2", "cm.link", "cm.vecRandom", "vec.add"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
