// charming example: Paths from cm.pathContext
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Paths from cm.pathContext",
  summary:
    "cm.pathContext() gives a d3-path style context that records its calls, so path code written against a canvas context can feed cm.path through toArray(). A spiral of alternating half-circle arcs and a quadratic ribbon are built with moveTo, arc and quadraticCurveTo every frame, then drawn as command arrays.",
  section: "Shape",
  tags: ["cm.pathContext", "cm.path", "d", "moveTo", "arc", "quadraticCurveTo", "toArray"],
  docs: ["repo/docs/shape.md", "repo/docs/path.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
