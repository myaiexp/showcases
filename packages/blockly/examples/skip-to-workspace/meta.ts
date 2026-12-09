// blockly example: Skip Link to the Workspace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Skip Link to the Workspace",
  summary: "Pages with a lot of content before the editor should offer a skip link. This one calls focusTree on the workspace so the next key press goes to the blocks, and the panel confirms where focus is.",
  section: "Accessibility",
  tags: ["getFocusManager","focusTree","skip link","WCAG 2.4.1"],
  docs: [
    "repo/packages/docs/docs/guides/app-integration/accessibility/best-practices.mdx",
    "repo/packages/docs/docs/guides/configure/focus.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
