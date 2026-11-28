// g2 example: Treemap of the flare hierarchy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Treemap of the flare hierarchy',
  summary:
    'The nested flare JSON drawn as a treemap, with a tile algorithm you can switch in the full view; labels sit top-left of each rectangle and colour follows the top-level package.',
  section: 'Graph',
  tags: ['treemap', 'layout.tile', 'encode.value', 'paddingInner'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/treemap.en.md',
    'repo/site/docs/charts/treemap.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
