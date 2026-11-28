// paper-js example: Mouse vectors: brush stroke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mouse vectors: brush stroke",
  summary:
    "A brush tool: points either side of the stroke, offset by half a rotated delta, are added and inserted, then smoothed into a filled body.",
  section: "Interaction",
  tags: ["ToolEvent#delta","Path#insert","Path#smooth","Tool#maxDistance"],
  docs: ["repo/content/07-Tutorials/04-Interaction/03-Working with Mouse Vectors/tutorial.txt","repo/content/08-Reference/ToolEvent/class.txt","repo/content/08-Reference/Path/class.txt"],
  provenance: 'pure',
  added: '2026-11-28',
});
