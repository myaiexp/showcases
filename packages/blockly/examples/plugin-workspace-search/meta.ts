// blockly example: Workspace Search
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Workspace Search",
  summary: "A search bar opens with Ctrl+F or Cmd+F, highlights matching blocks and greys the rest, and steps through matches. The card searches for terms in turn.",
  section: "Workspace Plugins",
  tags: ["@blockly/plugin-workspace-search","WorkspaceSearch","open","searchAndHighlight","next","previous"],
  docs: [
    "repo/packages/plugins/workspace-search/README.md"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
