// quickdraw example: Undo and Redo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Undo and Redo",
  summary:
    "Five strokes are drawn, then store.undo() takes them back one by one and store.redo() brings them back, with canUndo, canRedo and the stack sizes shown. Undo and Redo buttons keep walking.",
  section: "Getting started",
  tags: ["store.undo", "store.redo", "canUndo", "canRedo", "listenHistory"],
  docs: [
    "repo/apps/docs/content/index.mdx",
    "repo/apps/docs/content/data-model.mdx",
    "repo/packages/core/src/store.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
