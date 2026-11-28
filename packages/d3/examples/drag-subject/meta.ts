// d3 example: drag.subject: picking what is dragged
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "drag.subject: picking what is dragged",
  summary: "One canvas of 120 circles with no element per circle. drag.subject runs a hit test on press (the nearest circle within its radius) and returns it, so the drag events carry that circle as event.subject and move it. Cards drag by a scripted pointer.",
  section: "d3-drag",
  tags: ["drag","drag.subject","drag.on","d3.pointer"],
  docs: [
    "repo/docs/d3-drag.md",
    "repo/docs/d3-selection/events.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
