// blockly example: Horizontal-only Drag Strategy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Horizontal-only Drag Strategy",
  summary: "The repeat block has a custom drag strategy that locks it to its row, so it slides left and right but never up or down. Other blocks drag normally. The card drags it by calling the strategy.",
  section: "Dragging",
  tags: ["setDragStrategy","IDragStrategy","BlockDragStrategy","drag","startDrag"],
  docs: [
    "repo/packages/docs/docs/guides/configure/dragging/block-drag-strategies.mdx",
    "repo/packages/docs/docs/guides/configure/dragging/draggable.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
