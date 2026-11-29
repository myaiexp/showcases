// mosaic-vgplot example: A menu writing a Param
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A menu writing a Param",
  summary:
    "A menu with explicit options sets a Param to the chosen colour string. The histogram's fill reads the Param, so choosing re-paints without a query.",
  section: "Core: Params",
  tags: ["Param.value", "menu", "rectY", "bin", "fill"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/param.md",
    "repo/docs/api/inputs/menu.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
