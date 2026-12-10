// shiki example: Whitespace merging
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Whitespace merging",
  summary:
    "The same indented line rendered three ways, with every token span outlined. By default Shiki folds whitespace into the next token to save spans; false keeps the grammar's own tokens, and 'never' splits leading and trailing spaces into spans of their own.",
  section: "Usage",
  tags: ["codeToHtml", "mergeWhitespaces"],
  docs: ["repo/packages/types/src/options.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
