// hyperframes example: Bound text with data-var-text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Bound text with data-var-text",
  summary:
    "The headline, subtitle and tag of this poster are plain elements with data-var-text=\"headline\" and no script: the runtime replaces their text from the declared variables. In the full view a select passes another set of values and the same composition re-plays with new words.",
  section: "Variables",
  tags: ["data-var-text", "data-composition-variables", "window.__hfVariables", "string variable"],
  docs: ["repo/docs/concepts/variables.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
