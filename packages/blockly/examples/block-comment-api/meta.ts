// blockly example: Work with Block Comments in Code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Work with Block Comments in Code",
  summary: "The comment API works whatever the block state: set text to add the icon, read it back, and pass null to remove it. The readout shows the current text.",
  section: "Comments",
  tags: ["getCommentText","setCommentText","null removes"],
  docs: [
    "repo/packages/docs/docs/guides/configure/block_comment.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
