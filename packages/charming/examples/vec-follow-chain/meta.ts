// charming example: A chain that follows: set, clone and mag
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A chain that follows: set, clone and mag",
  summary:
    "Each segment of a chain keeps its distance to the one ahead: take the vector between them, set its magnitude to the segment length, and put the segment there with set. clone keeps the head's position from being altered. The head follows the pointer and the body trails behind as a tapering snake.",
  section: "Vector",
  tags: ["vec.set", "vec.clone", "vec.mag", "cm.vecSub", "cm.link"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
