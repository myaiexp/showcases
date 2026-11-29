// mosaic-vgplot example: toggleColor with highlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "toggleColor with highlight",
  summary: "Click a dot to pick its species; shift-click adds more. toggleColor writes a point selection over the colour field and highlight dims every dot outside it.",
  section: "Interactors",
  tags: ["toggleColor", "highlight", "Selection.intersect", "shift-click"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
