// charming example: Steering: seek and arrive
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Steering: seek and arrive",
  summary:
    "A steering force is the desired velocity minus the current one, limited with clamp. Seek always wants full speed toward the target and overshoots; arrive scales the desired speed down inside a radius and settles. Both vehicles chase the pointer, drawn as triangles that turn to vec.angle().",
  section: "Vector",
  tags: ["cm.vecSub", "vec.mag", "vec.clamp", "vec.angle", "steering"],
  docs: ["repo/docs/vector.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
