// mosaic-vgplot example: Reverse and zero
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reverse and zero",
  summary: "xReverse flips the x range and yZero forces the y domain to include zero. Two menus holding true and false values toggle them on a scatter of walking-and-driving data.",
  section: "Plots & attributes",
  tags: ["xReverse", "yReverse", "yZero", "menu", "Param.value"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
