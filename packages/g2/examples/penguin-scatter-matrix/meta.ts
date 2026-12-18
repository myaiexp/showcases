// g2 example: Penguin measurements as a scatter matrix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Penguin measurements as a scatter matrix',
  summary:
    'Four penguin measurements plotted against each other with repeatMatrix: one encode list makes a grid of scatter plots, one for every pair of fields, coloured by species.',
  section: 'Highlights',
  tags: ['repeatMatrix', 'position', 'point', 'species'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/repeatMatrix.en.md',
    'repo/site/docs/manual/core/mark/point.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
