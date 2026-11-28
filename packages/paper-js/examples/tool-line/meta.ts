// paper-js example: Mouse tools: draw a line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mouse tools: draw a line",
  summary:
    "A line tool: onMouseDown starts a two-segment path and onMouseDrag moves its last segment to the pointer.",
  section: "Interaction",
  tags: ["Tool#onMouseDrag","Path#lastSegment","ToolEvent"],
  docs: ["repo/content/07-Tutorials/04-Interaction/01-Creating Mouse Tools/tutorial.txt","repo/content/08-Reference/Tool/class.txt","repo/content/08-Reference/Path/class.txt"],
  provenance: 'pure',
  added: '2026-11-28',
});
