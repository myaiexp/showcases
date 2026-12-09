// blockly example: Category Toolbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Category Toolbox",
  summary: "A toolbox of coloured categories. Selecting a category opens its blocks in a flyout; the card walks through the categories on its own.",
  section: "Toolbox",
  tags: ["categoryToolbox","category","categorystyle","getToolboxItems","setSelectedItem"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/category.mdx",
    "repo/packages/docs/docs/guides/configure/toolboxes/toolbox.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
