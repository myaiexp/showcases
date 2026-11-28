// d3 example: Transposing the flows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Transposing the flows",
  summary: "chordTranspose reads the same matrix column by column, so ribbons that showed trips leaving a district now show trips arriving. A switch flips between chordDirected and chordTranspose and the arrows turn round.",
  section: "d3-chord",
  tags: ["chordDirected","chordTranspose","ribbonArrow","ribbon.padAngle"],
  docs: ["repo/docs/d3-chord/chord.md","repo/docs/d3-chord/ribbon.md","repo/docs/d3-chord.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
