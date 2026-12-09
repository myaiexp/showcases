// blockly example: Block Comments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block Comments",
  summary: "Blocks carry comments in a bubble opened from a small icon. The card adds comments from code and opens the bubbles; users add them from the block menu.",
  section: "Comments",
  tags: ["setCommentText","getCommentText","CommentIcon","setBubbleVisible","comments"],
  docs: [
    "repo/packages/docs/docs/guides/configure/block_comment.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
