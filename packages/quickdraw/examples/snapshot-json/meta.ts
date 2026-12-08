// quickdraw example: Snapshot as JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Snapshot as JSON",
  summary:
    "The document snapshot shown live as JSON next to the board. Save keeps it as a string, Restore loads it back with loadSnapshot, so a cleared board returns exactly as it was.",
  section: "Persistence",
  tags: ["getSnapshot", "loadSnapshot", "JSON"],
  docs: [
    "repo/apps/docs/content/persistence.mdx",
    "repo/apps/docs/content/data-model.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
