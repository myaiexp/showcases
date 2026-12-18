// d3 example: D3’s API as a living tree
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'D3’s API as a living tree',
  summary:
    'All 1,117 symbols of the docs’ API index, under their topics and modules, as a force-directed tree on canvas: forceLink pulls each child to its parent, forceManyBody spreads them, forceX and forceY hold the cloud together. Drag any node (picked with simulation.find as the drag subject); hover to read its description.',
  section: 'Highlights',
  tags: ['forceSimulation', 'forceLink', 'link.distance', 'forceManyBody', 'manyBody.distanceMax', 'forceX', 'forceY', 'simulation.find', 'simulation.alphaTarget', 'simulation.force', 'drag.subject', 'hierarchy', 'node.links', 'node.descendants'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/api.md',
    'repo/docs/d3-force/simulation.md',
    'repo/docs/d3-force/link.md',
    'repo/docs/d3-force/many-body.md',
    'repo/docs/d3-force/position.md',
    'repo/docs/d3-force.md',
    'repo/docs/d3-drag.md',
    'repo/docs/d3-hierarchy/hierarchy.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
