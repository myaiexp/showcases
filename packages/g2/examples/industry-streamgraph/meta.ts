// g2 example: Unemployment by industry as a streamgraph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Unemployment by industry as a streamgraph',
  summary:
    'Unemployment in 14 US industries from 2000 to 2010 as a streamgraph: stackY piles the areas up and symmetryY centres every stack on zero. The full view switches the area shape.',
  section: 'Highlights',
  tags: ['area', 'stackY', 'symmetryY', 'shape', 'pathIn'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/transform/symmetryY.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
    'repo/site/docs/manual/core/mark/area.en.md',
    'repo/site/docs/manual/core/animate/pathIn.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
