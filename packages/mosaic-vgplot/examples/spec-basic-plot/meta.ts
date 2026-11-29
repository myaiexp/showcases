// mosaic-vgplot example: A JSON spec becomes a running plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A JSON spec becomes a running plot",
  summary:
    "A declarative spec, written as a plain object, goes through parseSpec and astToDOM and comes out as a live brushable histogram on the page's DuckDB. The returned params map shows the brush's value.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "params", "intervalX", "rectY", "bin", "count"],
  docs: [
    "repo/docs/spec/index.md",
    "repo/docs/api/spec/format.md",
    "repo/docs/api/spec/parser-generators.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
