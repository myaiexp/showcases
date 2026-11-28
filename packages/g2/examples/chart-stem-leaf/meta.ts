// g2 example: Stem-and-leaf plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stem-and-leaf plot',
  summary:
    'Twenty exam scores split into tens (the stem) and units (the leaves), laid out as text marks on a fixed 0-1 scale with a lineX separator: a distribution shown with every value kept.',
  section: 'Chart Gallery',
  tags: ['text', 'lineX', 'scale.domain', 'style.textAlign'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/stem-leaf.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
