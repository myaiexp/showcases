// charming example: mapPosition: scaleX and scaleY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapPosition: scaleX and scaleY",
  summary:
    "mapPosition builds its x and y scales with cm.scaleLinear unless scaleX or scaleY says otherwise. The same power-law points are drawn on linear axes, then with a log x, then with a sqrt y, so a long tail that hugged the left edge spreads out across the pane.",
  section: "Transform",
  tags: ["cm.mapPosition", "scaleX", "scaleY", "cm.scaleLog", "cm.scaleSqrt", "cm.scaleLinear"],
  docs: ["repo/docs/transform.md", "repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
