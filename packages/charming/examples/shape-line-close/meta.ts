// charming example: Line through a group, open or closed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Line through a group, open or closed",
  summary:
    "cm.line is one polyline through the x and y of every datum in a group, taking its stroke from the first datum. The close option joins the last point back to the first. A spinning star switches close on and off, and the checkbox in the full view does it by hand.",
  section: "Shape",
  tags: ["cm.line", "close", "stroke", "strokeWidth"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
