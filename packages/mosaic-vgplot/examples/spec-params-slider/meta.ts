// mosaic-vgplot example: Params and SQL references in a spec
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Params and SQL references in a spec",
  summary:
    "Top-level params are named with $ in the spec. A slider writes $scale, and a plot's y channel is a SQL expression that multiplies by it. The Map astToDOM returns lets code move the slider too.",
  section: "Spec",
  tags: ["parseSpec", "astToDOM", "params", "slider", "sql", "dot"],
  docs: [
    "repo/docs/api/spec/format.md",
    "repo/docs/api/spec/parser-generators.md",
    "repo/docs/spec/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
