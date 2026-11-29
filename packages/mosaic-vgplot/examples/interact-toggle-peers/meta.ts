// mosaic-vgplot example: toggle with peers false
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "toggle with peers false",
  summary: "In a crossfilter, a plot is normally exempt from its own selection. Setting peers to false lets the toggle filter the other marks in the same plot, so choosing an island redraws the stacked bars.",
  section: "Interactors",
  tags: ["toggle", "peers", "Selection.crossfilter", "barY", "filterBy"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
