// g2 example: Mosaic chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mosaic chart',
  summary:
    'Sales by product and region as a cell mark where colour is the price category and the size channel scales each tile between 0.3 and 1, so tile area carries a second measure.',
  section: 'Chart Gallery',
  tags: ['cell', 'encode.size', 'scale.size.range', 'inset', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/mosaic.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
