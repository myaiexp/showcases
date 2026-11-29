// charming example: Text alignment and font options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Text alignment and font options",
  summary:
    "cm.text draws a string at x and y with fontSize, fontFamily and fontWeight, and textAlign and textBaseline decide which point of the string sits at that position. A crosshair marks the position while the word is redrawn with each align and baseline pair, filled and outlined; in the full view each option has its own control.",
  section: "Shape",
  tags: ["cm.text", "textAlign", "textBaseline", "fontSize", "fontFamily", "fontWeight", "stroke"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
