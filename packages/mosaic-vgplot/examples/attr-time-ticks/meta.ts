// mosaic-vgplot example: Time scale and ticks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Time scale and ticks",
  summary: "Seattle's daily highs on a UTC time scale. A menu changes xTicks between month, quarter and year intervals and xTickFormat follows.",
  section: "Plots & attributes",
  tags: ["xScale", "utc", "xTicks", "xTickFormat", "lineY", "menu"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
