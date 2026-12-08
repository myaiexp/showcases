// quickdraw example: Incremental Saves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Incremental Saves",
  summary:
    "Instead of whole snapshots, every diff is appended to a log as JSON beside one base snapshot. A read-only board is rebuilt from base plus log with applyDiff, and the readout compares the bytes written.",
  section: "Persistence",
  tags: ["store.listen", "applyDiff", "getSnapshot", "loadSnapshot", "Diff"],
  docs: [
    "repo/apps/docs/content/persistence.mdx",
    "repo/apps/docs/content/data-model.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
