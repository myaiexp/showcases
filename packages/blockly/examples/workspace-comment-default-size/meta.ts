// blockly example: Default Comment Size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Default Comment Size",
  summary: "New workspace comments start at a default size held in a static property. This example raises it to 280 by 120 only while it creates its comments and then puts the old value back.",
  section: "Comments",
  tags: ["comments.CommentView.defaultCommentSize","Size","RenderedWorkspaceComment"],
  docs: [
    "repo/packages/docs/docs/guides/configure/workspace_comment.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
