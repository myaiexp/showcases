// charming example: Points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Points",
  summary:
    "cm.point draws a dot at x and y; its stroke colour and strokeWidth set the dot's colour and size. A grid of points swells and shrinks in a travelling wave, each point reading its width and hue from one datum.",
  section: "Shape",
  tags: ["cm.point", "stroke", "strokeWidth", "x", "y"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
