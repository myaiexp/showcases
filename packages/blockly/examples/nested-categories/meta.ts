// blockly example: Nested Categories
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nested Categories",
  summary: "A category can hold sub-categories. Nested ones are collapsed by default; the Math group here starts expanded.",
  section: "Toolbox",
  tags: ["category.contents","expanded","categorystyle"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/nested.mdx",
    "repo/packages/docs/docs/guides/configure/toolboxes/disable-categories.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
