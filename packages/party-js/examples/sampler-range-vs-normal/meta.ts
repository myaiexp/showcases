// party-js example: range vs normal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'range vs normal',
  summary:
    'Dots rain down from two streams whose x offsets come from range() and normal(). The uniform stream is a flat band, the normal one a bell curve that piles up in the middle and has no hard limit.',
  section: 'Samplers and randomness',
  tags: ['range', 'normal', 'position'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/numeric.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
