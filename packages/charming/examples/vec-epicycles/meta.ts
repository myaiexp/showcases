// charming example: Epicycles from vecFromAngle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Epicycles from vecFromAngle",
  summary:
    "vecFromAngle gives the unit vector at an angle, so scaling it with mult places a point on a circle, and adding several of them chains circles on circles. Four arms with different radii and speeds trace a curve; the arms are drawn as links and the traced path is a single cm.line through the history.",
  section: "Vector",
  tags: ["cm.vecFromAngle", "vec.mult", "vec.add", "vec.clone", "cm.line"],
  docs: ["repo/docs/vector.md", "repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
