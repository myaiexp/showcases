// g2 example: Tree from an inline object
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tree from an inline object',
  summary:
    'The smallest tree: a root with two branches and four leaves passed as one nested object through data.value, drawn by the tree mark with labels from each node name.',
  section: 'Graph',
  tags: ['tree', 'data.value', 'style.labelText', 'nodeFill'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/tree.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
