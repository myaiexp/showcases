// opentype-js example: BoundingBox class
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "BoundingBox class",
  summary:
    "opentype.BoundingBox grows around hand-made curves: addBezier for a cubic, addQuad for a quadratic, addPoint for loose points, on control points that drift.",
  section: "Path",
  tags: ["BoundingBox.addPoint","BoundingBox.addBezier","BoundingBox.addQuad","opentype.BoundingBox"],
  docs: ["repo/README.md","repo/src/bbox.mjs","repo/src/path.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
