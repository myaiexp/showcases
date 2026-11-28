// d3 example: Band scale: align and round
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Band scale: align and round",
  summary: "When the bands do not fill the range, align says where the leftover space goes, 0 left, 0.5 centred, 1 right. With round on, bands snap to whole pixels, which keeps edges crisp at the cost of a little unused range.",
  section: "d3-scale",
  tags: ["scaleBand","band.align","band.round","band.rangeRound","band.range"],
  docs: [
    "repo/docs/d3-scale/band.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
