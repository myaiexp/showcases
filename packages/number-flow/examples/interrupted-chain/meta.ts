// number-flow example: Interrupted Chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Interrupted Chain',
  summary:
    'Bursts of five updates 180 ms apart interrupt each other mid-animation. The counters show five updates but only one animationsstart and one animationsfinish for the whole chain.',
  section: 'Events',
  tags: ['animationsstart', 'animationsfinish', 'update', 'addEventListener'],
  docs: ['repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
