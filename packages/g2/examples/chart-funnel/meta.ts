// g2 example: Funnel chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Funnel chart',
  summary:
    'A sales funnel from visits to deals: a transposed interval mark with shape funnel and a symmetryY transform centres each bar so the stages narrow like a funnel.',
  section: 'Chart Gallery',
  tags: ['interval', 'shape.funnel', 'symmetryY', 'transpose', 'contrastReverse'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/funnel.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
