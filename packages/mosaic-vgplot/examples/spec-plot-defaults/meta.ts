// mosaic-vgplot example: plotDefaults and meta
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "plotDefaults and meta",
  summary:
    "plotDefaults gives every plot in a spec the same attributes, so two plots need not repeat width, height or grids. meta carries a title and description that parseSpec keeps on the AST.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "plotDefaults", "meta", "hconcat"],
  docs: [
    "repo/docs/api/spec/format.md",
    "repo/docs/spec/index.md",
    "repo/docs/api/spec/parser-generators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
