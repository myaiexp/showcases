// g2 example: Slicing the first rows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Slicing the first rows",
  summary:
    'Only a window of the stock series is drawn: slice takes start and end indexes, here moved by sliders in the full view.',
  section: "Data",
  tags: ['data', 'transform', 'slice', 'start', 'end'],
  docs: [
    'repo/site/docs/manual/core/data/slice.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
