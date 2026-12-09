// blockly example: Workspace Comments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace Comments",
  summary: "Free-floating notes on the workspace. The context menu gains Add Comment, Duplicate and Delete once the comment items are registered, and comments are also created in code.",
  section: "Comments",
  tags: ["ContextMenuItems.registerCommentOptions","RenderedWorkspaceComment","setText","setSize","commentCreate"],
  docs: [
    "repo/packages/docs/docs/guides/configure/workspace_comment.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
