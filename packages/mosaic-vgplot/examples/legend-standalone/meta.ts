// mosaic-vgplot example: Standalone legend with for
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Standalone legend with for",
  summary: "name gives a plot an id; colorLegend with for returns a detached element that reads that plot's scale. Place it anywhere in the layout, here below the chart in a vconcat.",
  section: "Legends",
  tags: ["colorLegend", "for", "name", "vconcat", "swatches"],
  docs: ["repo/docs/api/vgplot/legends.md", "repo/docs/api/vgplot/plot.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
