// mosaic-vgplot example: ast.toJSON normalises a spec
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "ast.toJSON normalises a spec",
  summary:
    "parseSpec turns a spec into an AST, and toJSON turns it back into a normalised spec. A selection used as $brush but never declared comes back with an explicit intersect definition.",
  section: "Spec",
  tags: ["parseSpec", "toJSON", "ast.params", "ast.data", "ast.meta", "ast.root"],
  docs: [
    "repo/docs/api/spec/parser-generators.md",
    "repo/docs/api/spec/format.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
