// mosaic-vgplot example: Pan and zoom as a filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pan and zoom as a filter",
  summary: "The x and y selections of a panZoom can filter other marks. Zoom into the scatter and the species bars count only the penguins in view, because the viewport is a predicate.",
  section: "Interactors",
  tags: ["panZoom", "Selection.intersect", "include", "filterBy", "barY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
