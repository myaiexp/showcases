// blockly example: Hide and Disable Categories
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Hide and Disable Categories",
  summary: "Categories can be disabled (greyed, not openable) or hidden entirely from code. Buttons act on Loops; the card cycles through disabled, hidden and normal.",
  section: "Toolbox",
  tags: ["setDisabled","hide","show","hidden","getToolboxItems"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/disable-categories.mdx",
    "repo/packages/docs/docs/guides/configure/toolboxes/programmatic.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
