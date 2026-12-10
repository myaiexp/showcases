// crashcat example: Box
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Box",
  summary:
    "A wall of bricks, each a box defined by half extents, is knocked down by a heavy ball and rebuilt.",
  section: "Shapes",
  tags: ["box.create", "halfExtents", "density"],
  docs: ["repo/README.md", "repo/src/shapes/box.ts", "repo/docs/shapes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
