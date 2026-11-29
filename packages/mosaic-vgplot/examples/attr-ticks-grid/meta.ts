// mosaic-vgplot example: Tick count and grid lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tick count and grid lines",
  summary: "A slider sets xTicks and yTicks, and xGrid with yGrid draw a line at every tick. Ticks are chosen to be round numbers near the count you ask for.",
  section: "Plots & attributes",
  tags: ["xTicks", "yTicks", "xGrid", "yGrid", "xTickSpacing", "slider"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
