// hyperframes example: Variables inside a nested copy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Variables inside a nested copy",
  summary:
    "badge.html is placed twice with different data-variable-values. Inside a nested copy the runtime's direct bindings (data-var-text, the --id custom properties) did not carry the host's values in 0.9.104 (the colour stayed the declared default), so the file binds itself: getVariables() returns that host's values, and the script sets the label and a --tint property (not --accent: the runtime re-sets that one to the default).",
  section: "Variables",
  tags: ["data-variable-values", "__hyperframes.getVariables", "data-composition-variables", "data-composition-src", "nested composition"],
  docs: ["repo/docs/concepts/variables.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
