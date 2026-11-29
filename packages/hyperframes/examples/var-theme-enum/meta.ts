// hyperframes example: Enum themes in three copies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Enum themes in three copies",
  summary:
    "widget.html declares theme (an enum), level (a number) and label (a string). Three hosts pass different values with data-variable-values; each copy reads its own with getVariables() and picks a light, dark or neon palette and a fill level, so one file reads as three widgets.",
  section: "Variables",
  tags: ["enum variable", "data-variable-values", "__hyperframes.getVariables", "data-composition-src", "nested composition"],
  docs: ["repo/docs/concepts/variables.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
