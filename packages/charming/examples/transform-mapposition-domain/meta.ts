// charming example: mapPosition: fixed domains scroll the view
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "mapPosition: fixed domains scroll the view",
  summary:
    "Without domainX and domainY the data's extent fills the canvas every frame. Setting them fixes the window, so a long series slides through it: domainX moves along a 400-unit sine series, with domainY pinned so the height does not breathe. A filter drops the points far outside the window before they are drawn.",
  section: "Transform",
  tags: ["cm.mapPosition", "domainX", "domainY", "padding", "cm.filter"],
  docs: ["repo/docs/transform.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
