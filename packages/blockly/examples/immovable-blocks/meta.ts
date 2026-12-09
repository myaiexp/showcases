// blockly example: Fixed and Movable Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fixed and Movable Blocks",
  summary: "The set block is pinned with setMovable(false), so dragging it pans the workspace instead. The toggle changes that, and setDeletable controls whether Delete removes it.",
  section: "Dragging",
  tags: ["setMovable","isMovable","setDeletable","IDraggable.isMovable"],
  docs: [
    "repo/packages/docs/docs/guides/configure/dragging/draggable.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
