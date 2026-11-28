// g2 example: Boxplot chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Boxplot chart',
  summary:
    'Michelson-Morley speed of light measurements per experiment as a boxplot mark: G2 computes the quartiles, whiskers and outlier points itself, styled with boxFill and pointStroke.',
  section: 'Chart Gallery',
  tags: ['boxplot', 'boxFill', 'pointStroke', 'encode.x'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/boxplot.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
