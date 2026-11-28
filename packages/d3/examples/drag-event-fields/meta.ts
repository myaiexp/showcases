// d3 example: The drag event object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The drag event object",
  summary: "A draggable disc with a live table of every field on the event: type, x and y, dx and dy, subject, identifier, active and the source event. Start, drag and end are separate listeners, and event.on adds a listener for the rest of that gesture.",
  section: "d3-drag",
  tags: ["drag","drag.on","drag.subject","d3.pointer","dragDisable"],
  docs: [
    "repo/docs/d3-drag.md",
    "repo/docs/d3-selection/events.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
