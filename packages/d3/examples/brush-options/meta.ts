// d3 example: Brush options: extent, filter, key modifiers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Brush options: extent, filter, key modifiers",
  summary: "The brush's configuration in one place. Extent limits the area, filter decides which presses may start a brush (here left button only, or only with Shift held), keyModifiers turns the Shift and Alt keys on or off, handleSize widens the grips, and clear removes the selection.",
  section: "d3-brush",
  tags: ["brush.extent","brush.filter","brush.keyModifiers","brush.handleSize","brush.touchable","brush.clear","brushSelection","brush"],
  docs: [
    "repo/docs/d3-brush.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
