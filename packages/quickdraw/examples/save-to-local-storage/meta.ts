// quickdraw example: Save on Change
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Save on Change",
  summary:
    "A debounced save of store.getSnapshot() on every change and a restore with loadSnapshot(snap, \"remote\") plus fitContent. Reload board rebuilds the board from storage. Cards use an in-memory Map instead of localStorage.",
  section: "Persistence",
  tags: ["getSnapshot", "loadSnapshot", "store.listen", "fitContent", "localStorage"],
  docs: [
    "repo/apps/docs/content/persistence.mdx",
    "repo/apps/docs/content/core.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
