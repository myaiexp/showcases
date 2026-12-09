// blockly example: Restyle Everything with CSS
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Restyle Everything with CSS",
  summary: "The CSS codelab approach: no theme, just rules keyed on the block style classes (logic_blocks, loop_blocks) and on classes added to category rows through cssConfig. Disabled blocks keep their pattern.",
  section: "Appearance",
  tags: ["CSS","blocklyPath","blocklyShadow","blocklyDisabledPattern","cssConfig.row","blocklyDropdownText"],
  docs: [
    "repo/packages/docs/docs/codelabs/css/blocks.mdx",
    "repo/packages/docs/docs/codelabs/css/categories.mdx",
    "repo/packages/docs/docs/codelabs/css/tour.mdx",
    "repo/packages/docs/docs/guides/configure/appearance/css.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
