// hyperframes example: The seven variable kinds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The seven variable kinds",
  summary:
    "One data-composition-variables declaration with every kind the docs list: string, number, color, boolean, enum, font and image. Each tile shows its variable through a direct binding (data-var-text, data-var-src, var(--id)); the full view can swap in a second set of values.",
  section: "Variables",
  tags: ["data-composition-variables", "string", "number", "color", "boolean", "enum", "font", "image", "data-var-text", "data-var-src"],
  docs: ["repo/docs/concepts/variables.mdx", "repo/docs/reference/html-schema.mdx"],
  provenance: 'pure',
  added: '2026-11-29',
});
