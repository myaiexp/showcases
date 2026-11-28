// d3 example: d3.dispatch as an event bus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "d3.dispatch as an event bus",
  summary: "Three views know nothing of each other; they only listen to and emit events on one shared dispatch. Hovering a bar, a dot or a slice of the donut sends \"highlight\", and the other two react. A card hovers by itself.",
  section: "d3-dispatch",
  tags: ["dispatch","dispatch.on","dispatch.call","selection.on"],
  docs: [
    "repo/docs/d3-dispatch.md",
    "repo/docs/d3-selection/events.md",
    "repo/docs/d3-shape/pie.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
