// charming example: Clear with a translucent fill
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Clear with a translucent fill",
  summary:
    "cm.clear paints the whole canvas with its fill. An opaque colour wipes the previous frame, while a translucent one only dims it, so moving shapes leave fading trails. The alpha is set in the fill colour; the slider (and a timer in cards) steps from a hard clear to a long fade.",
  section: "Shape",
  tags: ["cm.clear", "fill", "fillOpacity", "animating"],
  docs: ["repo/docs/shape.md", "repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
