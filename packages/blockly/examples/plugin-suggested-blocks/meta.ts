// blockly example: Suggested Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Suggested Blocks",
  summary: "Two dynamic categories, Most Used and Recently Used, are filled by counting the blocks the user creates. The card creates blocks, and the categories reorder to match.",
  section: "Toolbox Plugins",
  tags: ["@blockly/suggested-blocks","SuggestedBlocks.init","MOST_USED","RECENTLY_USED","custom"],
  docs: [
    "repo/packages/plugins/suggested-blocks/README.md",
    "repo/packages/docs/docs/guides/configure/toolboxes/dynamic.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
