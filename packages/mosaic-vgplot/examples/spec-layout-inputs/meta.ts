// mosaic-vgplot example: Layout and inputs in a spec
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Layout and inputs in a spec",
  summary:
    "In a spec, hconcat, vconcat, hspace and vspace lay out an input row, a plot and a table, and each input is an object with an input key. A menu, a slider and a table share two params.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "hconcat", "vconcat", "hspace", "vspace", "menu", "slider", "table"],
  docs: [
    "repo/docs/api/spec/format.md",
    "repo/docs/api/inputs/menu.md",
    "repo/docs/api/inputs/slider.md",
    "repo/docs/api/inputs/table.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
