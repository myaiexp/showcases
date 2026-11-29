// mosaic-vgplot example: Color scale types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Color scale types",
  summary: "One column, six color scale types. Linear, sqrt, log and symlog stretch a ramp differently; quantile and quantize cut it into steps. A menu bound to colorScale switches live.",
  section: "Plots & attributes",
  tags: ["colorScale", "colorScheme", "quantile", "quantize", "menu"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/menu.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
