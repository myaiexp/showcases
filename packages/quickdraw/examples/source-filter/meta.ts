// quickdraw example: No Echo Loops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "No Echo Loops",
  summary:
    "The same two-board relay with and without the { source: \"user\" } filter on store.listen. Filtered, each edit is sent once; unfiltered, every received diff is forwarded back and the messages pile up to a cap.",
  section: "Real-time sync",
  tags: ["store.listen", "source", "applyDiff"],
  docs: [
    "repo/apps/docs/content/sync.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
