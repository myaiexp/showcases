// quickdraw example: Two Tabs, One Board
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two Tabs, One Board",
  summary:
    "Two boards with separate stores linked by a BroadcastChannel: user diffs go out as JSON, arrive with applyDiff as remote, and a newcomer asks for a snapshot. Open the page in a second tab to join.",
  section: "Highlights",
  tags: ["store.listen", "applyDiff", "loadSnapshot", "BroadcastChannel", "source"],
  docs: [
    "repo/apps/docs/content/sync.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
