// quickdraw example: Strokes Never Conflict
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Strokes Never Conflict",
  summary:
    "Two peers scribble over each other through a relay with a latency slider. Every stroke is a new record, so nothing is overwritten and both boards end with the same ids.",
  section: "Real-time sync",
  tags: ["applyDiff", "store.listen", "source", "ids"],
  docs: [
    "repo/apps/docs/content/sync.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
