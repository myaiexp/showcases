// d3 example: Dragging nodes with fx and fy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Dragging nodes with fx and fy",
  summary: "Pinning a node is setting its fx and fy. A drag sets them to the pointer and raises alphaTarget so the rest of the graph keeps moving; letting go clears them and the target. simulation.find(x, y, radius) picks the node under the pointer as the drag subject. Cards script the drag.",
  section: "d3-force",
  tags: ["forceSimulation","node.fx","node.fy","simulation.find","simulation.alphaTarget","drag","drag.subject","forceLink","forceManyBody"],
  docs: ["repo/docs/d3-force/simulation.md","repo/docs/d3-force/link.md","repo/docs/d3-force/many-body.md","repo/docs/d3-drag.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
