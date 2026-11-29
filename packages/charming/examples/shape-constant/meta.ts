// charming example: cm.constant for composite options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cm.constant for composite options",
  summary:
    "A composite shape normally gets every option as an array with one entry per datum. Wrapping an option in cm.constant hands the value over untouched, which suits whole palettes, flags and a centre point. A radial spoke composite receives colours as an array and axis as a boolean this way, and the axis flips on and off.",
  section: "Shape",
  tags: ["cm.constant", "composite shape", "cm.link", "cm.circle"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
