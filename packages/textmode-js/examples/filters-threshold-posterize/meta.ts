// textmode-js example: Threshold and posterize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Threshold and posterize',
  summary:
    'The same moving scene is cut to black and white by threshold, whose cutoff you can slide, or reduced to a few colour bands per channel by posterize. Both are called with named options on the global filter queue.',
  section: 'Filters',
  tags: ['filter', 'threshold', 'posterize', 'FiltersPlugin'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
