// g2 example: Force-directed graph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Force-directed graph',
  summary:
    'Les Miserables co-appearances laid out by the forceGraph mark, which runs a d3 force simulation on a nodes and links object; colours come from the d3 Tableau10 scheme.',
  section: 'Graph',
  tags: ['forceGraph', 'scale.color.range', 'schemeTableau10'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/forceGraph.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
