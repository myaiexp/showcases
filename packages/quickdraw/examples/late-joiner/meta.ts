// quickdraw example: Late Joiner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Late Joiner",
  summary:
    "A second board joins after the drawing exists: getSnapshot, loadSnapshot as remote, then live diffs both ways. Join and Leave buttons.",
  section: "Real-time sync",
  tags: ["getSnapshot", "loadSnapshot", "applyDiff", "store.listen"],
  docs: [
    "repo/apps/docs/content/sync.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
