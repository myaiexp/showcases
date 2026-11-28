// d3 example: Links: linkRadial and link with a curve
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Links: linkRadial and link with a curve",
  summary: "A radial tree drawn with linkRadial, whose angle and radius accessors turn polar tree coordinates into curves. Switch to d3.link with a curve factory such as curveBumpX to see the same links drawn by the general generator.",
  section: "d3-shape",
  tags: ["linkRadial","linkRadial.angle","linkRadial.radius","link","linkHorizontal","curveBumpX","curveBasis"],
  docs: [
    "repo/docs/d3-shape/radial-link.md",
    "repo/docs/d3-shape/link.md",
    "repo/docs/d3-shape/curve.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
