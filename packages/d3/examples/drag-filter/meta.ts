// d3 example: drag.filter and touchable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "drag.filter and touchable",
  summary: "The filter decides which presses begin a drag. Here the default (primary button, no Ctrl) is replaced so cards only drag by their handle bars, and the toggle swaps in a filter that also lets the right button through, with touchable controlling touch support.",
  section: "d3-drag",
  tags: ["drag","drag.filter","drag.touchable","drag.on","drag.subject"],
  docs: [
    "repo/docs/d3-drag.md",
    "repo/docs/d3-selection/events.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
