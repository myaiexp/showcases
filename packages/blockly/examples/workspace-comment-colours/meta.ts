// blockly example: Workspace Comment Colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace Comment Colours",
  summary: "Two CSS custom properties on the workspace colour the text area and the border and top bar of every workspace comment. Here a teal fill and a gold border replace the defaults.",
  section: "Comments",
  tags: ["--commentFillColour","--commentBorderColour","RenderedWorkspaceComment","CSS"],
  docs: [
    "repo/packages/docs/docs/guides/configure/workspace_comment.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
