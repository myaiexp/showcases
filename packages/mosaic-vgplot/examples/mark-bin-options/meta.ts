// mosaic-vgplot example: bin options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "bin options",
  summary: "bin accepts options: an explicit extent, a nice flag, an interval for dates. Athletes’ heights are binned in 0.05 m steps over a fixed 1.4 to 2.2 m extent, then the same bins stacked by sex.",
  section: "Marks",
  tags: ["bin", "rectY", "extent", "fill", "count"],
  docs: ["repo/docs/api/vgplot/marks.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
