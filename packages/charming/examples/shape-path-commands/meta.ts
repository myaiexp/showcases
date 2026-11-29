// charming example: Path command arrays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Path command arrays",
  summary:
    "cm.path draws anything given as an array of commands such as ['M', 0, 0], ['L', 10, 0], ['Z']. Six small paths each use a different command family, straight lines with Z, quadratic and cubic curves, an elliptical arc, and relative h and v steps, and each is placed with the x and y offset. Control points wobble so the curves read.",
  section: "Shape",
  tags: ["cm.path", "d", "x", "y", "M", "L", "C", "Q", "A", "H", "V", "Z"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
