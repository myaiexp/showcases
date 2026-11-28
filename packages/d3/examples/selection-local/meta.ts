// d3 example: Local variables: d3.local
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Local variables: d3.local",
  summary: "d3.local stores a value on a node that its descendants read as if it were their own. Nested squares inherit a hue from the nearest ancestor that set one, and clearing a node's local falls back to the next ancestor up.",
  section: "d3-selection",
  tags: ["local","local.set","local.get","local.remove","selection.each"],
  docs: [
    "repo/docs/d3-selection/locals.md",
    "repo/docs/d3-selection/control-flow.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
