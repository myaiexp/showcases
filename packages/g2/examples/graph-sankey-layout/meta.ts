// g2 example: Sankey layout options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sankey layout options',
  summary:
    'The UK energy sankey with sliders for layout.nodePadding and nodeWidth, showing how the d3-sankey layout trades node thickness against gaps.',
  section: 'Graph',
  tags: ['sankey', 'layout.nodePadding', 'layout.nodeWidth', 'nodeAlign'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/sankey.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
