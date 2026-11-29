// charming example: Rect anchor and rotate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rect anchor and rotate",
  summary:
    "A rect's x and y are its top-left corner by default and its centre with anchor 'center'; rotate turns it clockwise around its centre either way. The same rectangles are drawn with each anchor, with a dot at (x, y) so you can see which point the position names.",
  section: "Shape",
  tags: ["cm.rect", "anchor", "rotate", "width", "height"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
