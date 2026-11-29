// charming example: Standard appearance attributes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Standard appearance attributes",
  summary:
    "Most shapes share five appearance attributes. Five circles each animate one of them while the rest stay fixed: fill, fillOpacity, stroke, strokeWidth and strokeOpacity, each labelled. A circle with no fill is black on this dark pane, so the stroke-only ones set a transparent fill.",
  section: "Shape",
  tags: ["fill", "fillOpacity", "stroke", "strokeWidth", "strokeOpacity", "cm.circle"],
  docs: ["repo/docs/shape.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
