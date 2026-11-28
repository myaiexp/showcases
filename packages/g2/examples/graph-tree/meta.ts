// g2 example: Tree layout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tree layout',
  summary:
    'The analytics branch of flare as a node-link tree: the tree mark with a transposed coordinate lays it out left to right, and style callbacks place labels by node height.',
  section: 'Graph',
  tags: ['tree', 'layout.sortBy', 'transpose', 'style.labelText', 'nodeFill'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/tree.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
