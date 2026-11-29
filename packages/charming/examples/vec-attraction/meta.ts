// charming example: Attraction toward a point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Attraction toward a point",
  summary:
    "Gravity between two bodies points from one toward the other and falls with the square of the distance. vecSub gives the direction, clamp keeps the distance away from zero, and mag(value) sets the strength without changing the direction. Sixty movers orbit the attractor, which follows the pointer, and leave trails.",
  section: "Vector",
  tags: ["cm.vecSub", "vec.mag", "vec.clamp", "vec.add", "cm.vecRandom", "gravity"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
