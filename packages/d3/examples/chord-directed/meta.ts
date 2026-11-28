// d3 example: Directed flows with arrows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Directed flows with arrows",
  summary: "chordDirected keeps each direction of the matrix as its own chord, and ribbonArrow draws the flow with an arrow head at the target. The asymmetric commute matrix reads as who sends trips to whom.",
  section: "d3-chord",
  tags: ["chordDirected","ribbonArrow","ribbonArrow.headRadius","chord.padAngle","d3.arc"],
  docs: ["repo/docs/d3-chord/chord.md","repo/docs/d3-chord/ribbon.md","repo/docs/d3-chord.md","repo/docs/d3-shape/arc.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
