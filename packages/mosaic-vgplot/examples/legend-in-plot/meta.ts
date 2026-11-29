// mosaic-vgplot example: colorLegend inside a plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "colorLegend inside a plot",
  summary: "Called as a directive, colorLegend joins the plot itself and reads its colour scale, here a continuous ramp for body mass. Extra options such as label, width and tickFormat go to Observable Plot's legend.",
  section: "Legends",
  tags: ["colorLegend", "label", "width", "tickFormat", "colorScheme"],
  docs: ["repo/docs/api/vgplot/legends.md", "repo/docs/api/vgplot/attributes.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
