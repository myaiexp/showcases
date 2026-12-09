// blockly example: Mirror Two Workspaces
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mirror Two Workspaces",
  summary: "Two workspaces stay in sync by replaying the first one's events into the second. Edit on the left and the same change appears on the right.",
  section: "Events",
  tags: ["Events.fromJson","run","addChangeListener","isUiEvent","blockId"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
