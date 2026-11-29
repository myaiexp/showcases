// charming example: Dot, cross and angle readouts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Dot, cross and angle readouts",
  summary:
    "The dot product of a and b is the length of b's shadow along a (times a's length), the cross product's sign says which side b lies on, and angle() gives the direction of each. a spins slowly, b follows the pointer, the shadow is drawn along a, and the three numbers are printed beside them.",
  section: "Vector",
  tags: ["vec.dot", "vec.cross", "vec.angle", "vec.norm", "vec.mult", "vec.clone"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
