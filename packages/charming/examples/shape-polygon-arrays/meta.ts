// charming example: Many polygons from arrays of positions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Many polygons from arrays of positions",
  summary:
    "When each datum holds arrays of positions, every datum draws its own polygon. A honeycomb of hexagons is described as {x: [...], y: [...]} objects, one per cell, and a travelling wave scales each cell's corners and shifts its colour.",
  section: "Shape",
  tags: ["cm.polygon", "x", "y", "array options", "fill"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
