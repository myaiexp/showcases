// blockly example: Block Menu Feature Flags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block Menu Feature Flags",
  summary: "The collapse, comments and disable options decide whether a block context menu offers those items. Without a category toolbox they all default to false, so they are set explicitly here.",
  section: "Workspace",
  tags: ["collapse","comments","disable","ContextMenuRegistry","getContextMenuOptions"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
