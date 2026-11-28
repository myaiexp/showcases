// g2 example: Small multiples in a grid with facetRect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Small multiples in a grid with facetRect',
  summary:
    'The barley trial dataset as a grid of dot plots: facetRect splits it into columns by year and rows by site, and each cell plots yield per variety.',
  section: 'Composition',
  tags: ['facetRect', 'encode.x', 'encode.y', 'point'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/facetRect.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
