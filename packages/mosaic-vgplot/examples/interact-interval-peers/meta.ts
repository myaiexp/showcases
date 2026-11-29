// mosaic-vgplot example: intervalX with peers false
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "intervalX with peers false",
  summary: "In a crossfilter the brushed plot is normally exempt. With peers false, brushing the dates redraws the same plot's other mark: a faint total histogram stays put while the filtered one inside it shrinks.",
  section: "Interactors",
  tags: ["intervalX", "peers", "filterBy", "Selection.crossfilter", "rectY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
