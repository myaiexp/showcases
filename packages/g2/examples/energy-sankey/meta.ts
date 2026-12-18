// g2 example: Energy flows as a Sankey diagram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Energy flows as a Sankey diagram',
  summary:
    'UK energy flows in 2050 as a Sankey diagram. Nodes are placed by the d3-sankey layout and links are sized by value; the full view switches nodeAlign between justify, left, right and center.',
  section: 'Highlights',
  tags: ['sankey', 'layout.nodeAlign', 'nodePadding', 'linkFillOpacity'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/sankey.en.md',
    'repo/site/docs/charts/sankey.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
