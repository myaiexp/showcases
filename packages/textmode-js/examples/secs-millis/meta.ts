// textmode-js example: Seconds and milliseconds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seconds and milliseconds',
  summary:
    'A sine of t.secs pulses a block\'s colour and size once a second, with millis printed alongside. A slider assigns secs, which moves millis with it.',
  section: 'Animation and Timing',
  tags: ['secs', 'millis'],
  docs: ['repo/docs/animation-and-timing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
