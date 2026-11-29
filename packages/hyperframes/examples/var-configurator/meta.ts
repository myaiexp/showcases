// hyperframes example: A badge configurator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A badge configurator",
  summary:
    "Four variables on one badge: the name and accent colour are direct bindings (data-var-text and var(--accent)), the VIP ribbon boolean and the shape enum are read with getVariables() because they decide what exists. The full view has a field for each, re-playing the one composition.",
  section: "Variables",
  tags: ["data-composition-variables", "data-var-text", "var(--id)", "__hyperframes.getVariables", "enum variable", "boolean variable"],
  docs: ["repo/docs/concepts/variables.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
