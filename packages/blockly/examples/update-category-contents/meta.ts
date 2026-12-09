// blockly example: Update One Category
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Update One Category",
  summary: "Only the Rooms category is rewritten, with a new block list each time, while the rest of the toolbox stays as it was.",
  section: "Toolbox",
  tags: ["getToolboxItems","updateFlyoutContents","toolboxitemid","getToolboxItemById"],
  docs: [
    "repo/packages/docs/docs/guides/configure/toolboxes/modify.mdx",
    "repo/packages/docs/docs/guides/configure/toolboxes/programmatic.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
