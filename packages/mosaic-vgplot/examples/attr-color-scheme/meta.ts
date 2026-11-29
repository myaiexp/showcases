// mosaic-vgplot example: Color schemes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Color schemes",
  summary: "Penguin body mass coloured by a scheme chosen in a menu. colorScheme takes a Param, so swapping blues for viridis or turbo repaints the dots and the legend at once.",
  section: "Plots & attributes",
  tags: ["colorScheme", "colorLegend", "menu", "Param.value", "dot"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
