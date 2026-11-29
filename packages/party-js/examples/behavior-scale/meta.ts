// party-js example: scale in and out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'scale in and out',
  summary:
    'Dots grow from nothing and shrink away under scale(in, out). Sliders set the two durations; if they add up to more than the lifetime the transitions overlap.',
  section: 'Behaviors',
  tags: ['scale'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/scale.ts',
    'repo/src/behavior/envelope.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
