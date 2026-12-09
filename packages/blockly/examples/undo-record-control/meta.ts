// blockly example: Keep Changes off the Undo Stack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Keep Changes off the Undo Stack",
  summary: "One button adds a block normally, so undo removes it. The other wraps the same call in setRecordUndo(false), so the block appears but undo skips it.",
  section: "Events",
  tags: ["Events.setRecordUndo","Events.getRecordUndo","undo"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
