// textmode-js example: Glitch and film grain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glitch and film grain',
  summary:
    'The glitch filter tears the scene sideways by an amount you set, and filmGrain adds animated noise on top, fed the sketch clock as its time. Sliders set the glitch amount and the grain\'s strength and size.',
  section: 'Filters',
  tags: ['filter', 'glitch', 'filmGrain', 'intensity', 'size'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
