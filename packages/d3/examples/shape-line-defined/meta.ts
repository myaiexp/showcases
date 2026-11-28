// d3 example: Line: defined and gaps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Line: defined and gaps",
  summary: "A series with missing readings. line.defined breaks the path at every missing value, so the gap is visible; filtering the data instead draws a line straight across it, which hides that anything was missing.",
  section: "d3-shape",
  tags: ["line","line.defined","line.x","line.y","line.curve","area.defined"],
  docs: [
    "repo/docs/d3-shape/line.md",
    "repo/docs/d3-shape/area.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
