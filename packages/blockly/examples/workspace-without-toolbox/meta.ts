// blockly example: Workspace without a Toolbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace without a Toolbox",
  summary: "With no toolbox option Blockly shows only a workspace. Blocks come from code, and the options that default to the toolbox type (scrollbars, trashcan, collapse) default to off.",
  section: "Workspace",
  tags: ["inject","toolbox","scrollbars","load"],
  docs: [
    "repo/packages/docs/docs/guides/configure/configuration_struct.mdx",
    "repo/packages/docs/docs/guides/configure/fixed-size.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
