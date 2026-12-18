// g2 example: A century of natural disasters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A century of natural disasters',
  summary:
    'Deaths from eleven kinds of natural disaster, 1900 to 2017, as bubbles on one row per kind. A sqrt size scale keeps bubble area proportional to the death toll.',
  section: 'Highlights',
  tags: ['point', 'size', 'scale.size', 'sqrt', 'zoomIn'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/point.en.md',
    'repo/site/docs/manual/core/scale/sqrt.en.md',
    'repo/site/docs/manual/core/animate/zoomIn.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
