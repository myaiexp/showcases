// tsparticles example: Polygon mask: outside
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polygon mask: outside",
  summary:
    "The outside type keeps particles out of the polygon: they spawn around it and bounce off its edge.",
  section: "Plugins",
  tags: ["polygon", "polygon.type outside"],
  docs: ["repo/markdown/Options/Plugins/PolygonMask.md", "repo/plugins/polygonMask/README.md"],
  provenance: 'pure',
  added: '2026-12-09',
});
