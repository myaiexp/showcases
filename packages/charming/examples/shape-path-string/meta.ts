// charming example: Path from an SVG path string
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Path from an SVG path string",
  summary:
    "The d of a cm.path can be an SVG path string as well as command arrays. One heart outline is written once as a string and drawn for every datum at its own x and y offset, so a field of hearts rises through the pane with different sizes of stroke and opacity.",
  section: "Shape",
  tags: ["cm.path", "d", "path string", "x", "y"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
