// g2 example: binX with stacked species
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "binX with stacked species",
  summary:
    'A histogram of flipper length where each bin is split by species. binX counts per color group and stackY piles the groups up.',
  section: "Transform",
  tags: ['binX', 'stackY', 'thresholds', 'color', 'rect'],
  docs: [
    'repo/site/docs/manual/core/transform/binX.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
