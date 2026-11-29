// mosaic-vgplot example: nearestY with a readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "nearestY with a readout",
  summary: "nearestY picks the closest y value as you move up and down a histogram of delays. The selection's value is also read straight into a text line under the chart.",
  section: "Interactors",
  tags: ["nearestY", "Selection.single", "addEventListener", "readout", "ruleY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
