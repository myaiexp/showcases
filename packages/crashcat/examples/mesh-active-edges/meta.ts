// crashcat example: Active Edges on a Flat Mesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Active Edges on a Flat Mesh",
  summary:
    "Balls roll over the same flat mesh built with the default activeEdgeCosThresholdAngle and with -1: with every edge active they catch on the seams between triangles.",
  section: "Shapes",
  tags: ["activeEdgeCosThresholdAngle"],
  docs: ["repo/README.md", "repo/src/shapes/triangle-mesh.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
