// quickdraw example: Collaborative Undo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Collaborative Undo",
  summary:
    "Two peers draw over a relay, red and blue. Undo on peer A removes only A’s strokes, on both boards, because remote diffs never enter the local undo stack.",
  section: "Highlights",
  tags: ["store.undo", "applyDiff", "source", "store.listen"],
  docs: [
    "repo/apps/docs/content/sync.mdx",
    "repo/apps/docs/content/data-model.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
