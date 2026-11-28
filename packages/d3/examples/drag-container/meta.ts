// d3 example: drag.container: which coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "drag.container: which coordinates",
  summary: "Dragged inside a group that is rotated and scaled, event.x is measured in the drag's container. By default that is the parent node, so the circle follows the pointer exactly; setting container to the svg makes it use screen-like coordinates, and the circle visibly slips.",
  section: "d3-drag",
  tags: ["drag","drag.container","drag.on","selection.attr"],
  docs: [
    "repo/docs/d3-drag.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
