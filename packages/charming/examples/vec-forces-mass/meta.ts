// charming example: Forces and mass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Forces and mass",
  summary:
    "A force becomes an acceleration when it is divided by mass, and vec.div and vec.mult do that in place. Gravity is scaled up by each mover's mass so heavy and light balls fall alike, but the wind is not, so light balls are blown much further than heavy ones. The wind swaps sides on a timer.",
  section: "Vector",
  tags: ["cm.vec", "vec.div", "vec.mult", "vec.add", "vecMult", "force"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
