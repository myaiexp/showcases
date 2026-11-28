// g2 example: Staggered enter with delay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Staggered enter with delay",
  summary:
    'Bars that appear one after another. enterDelay is encoded as a function of the row index, so each bar starts a little later than the one before.',
  section: "Animate",
  tags: ['animate', 'enter', 'enterDelay', 'enterDuration', 'encode'],
  docs: [
    'repo/site/docs/manual/core/animate/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
