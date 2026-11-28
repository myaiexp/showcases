// d3 example: curveCardinal.tension
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "curveCardinal.tension",
  summary: "Cardinal splines pass through every point. Tension 0 gives the loose, rounded spline, 1 makes it tight and straight-edged, and values below zero let it overshoot. Open and closed variants are shown for the same tension.",
  section: "d3-shape",
  tags: ["curveCardinal","curveCardinal.tension","curveCardinalClosed","curveCardinalOpen","line.curve"],
  docs: [
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
