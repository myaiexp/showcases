// g2 example: Stacked area chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stacked area chart',
  summary:
    'US unemployed people by industry over twenty years: one area per industry, piled up with a stackY transform and coloured by industry.',
  section: 'Chart Gallery',
  tags: ['area', 'stackY', 'encode.color', 'scale.time'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/stacked-area.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
