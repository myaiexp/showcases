// d3 example: pathRound and digit counts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "pathRound and digit counts",
  summary: "d3.pathRound(digits) is a path whose string output rounds every coordinate to a number of decimals, shrinking the SVG while the drawing barely changes. A dense curve is drawn with the plain path in grey and pathRound in colour; the slider sets digits, and the character count falls with it. At 0 digits the polyline becomes visibly coarse.",
  section: "d3-path",
  tags: ["pathRound","path","path.moveTo","path.lineTo","path.toString"],
  docs: ["repo/docs/d3-path.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
