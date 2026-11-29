// mosaic-vgplot example: Two-way legend and plot binding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two-way legend and plot binding",
  summary: "With a single-resolution selection, a legend and a toggle interactor share state both ways: click a dot and the legend swatch lights up, click a swatch and the matching dots stay opaque.",
  section: "Legends",
  tags: ["colorLegend", "toggleColor", "highlight", "Selection.single", "as"],
  docs: ["repo/docs/api/vgplot/legends.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/interactors.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
