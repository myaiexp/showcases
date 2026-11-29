// hyperframes example: Variables in logic: a bar count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Variables in logic: a bar count",
  summary:
    "When a variable changes structure rather than a value, a direct binding is not enough: this script reads count and showValues from getVariables() and builds that many bars, with value labels or without. The slider and checkbox in the full view pass new values and re-play it.",
  section: "Variables",
  tags: ["__hyperframes.getVariables", "number variable", "boolean variable", "data-composition-variables"],
  docs: ["repo/docs/concepts/variables.mdx", "repo/docs/concepts/compositions.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
