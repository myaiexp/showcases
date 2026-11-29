// mosaic-vgplot example: densityX stack and normalize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "densityX stack and normalize",
  summary: "Flipper-length densities per species. Two menus bound to the stack and normalize options turn separate curves into a stacked area or rescale each to equal height.",
  section: "Density marks",
  tags: ["densityX", "stack", "normalize", "fill", "menu"],
  docs: ["repo/docs/api/vgplot/marks.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
