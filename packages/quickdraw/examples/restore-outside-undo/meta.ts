// quickdraw example: Restore Outside Undo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Restore Outside Undo",
  summary:
    "Four calls with an edit already on the undo stack: loadSnapshot with source remote or user, and applyDiff with remote or user. The readout shows which ones leave history alone and which add to it.",
  section: "Persistence",
  tags: ["loadSnapshot", "applyDiff", "source", "undos", "canUndo"],
  docs: [
    "repo/apps/docs/content/persistence.mdx",
    "repo/apps/docs/content/sync.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
