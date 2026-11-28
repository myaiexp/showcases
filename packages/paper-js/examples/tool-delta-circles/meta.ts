// paper-js example: Mouse tools: delta and middlePoint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mouse tools: delta and middlePoint",
  summary:
    "Drag events draw circles centered on ToolEvent#middlePoint with radius delta.length / 2, so pace sets size.",
  section: "Interaction",
  tags: ["ToolEvent#delta","ToolEvent#middlePoint","Tool#onMouseDrag"],
  docs: ["repo/content/07-Tutorials/04-Interaction/01-Creating Mouse Tools/tutorial.txt","repo/content/08-Reference/ToolEvent/class.txt"],
  provenance: 'pure',
  added: '2026-11-28',
});
