// party-js example: evaluateSampler for a rounded size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'evaluateSampler for a rounded size',
  summary:
    'A rounded(sampler) wrapper calls evaluateSampler() so it accepts a number or any sampler. The caption counts the distinct sizes of each burst: many for range, a handful of whole numbers for rounded.',
  section: 'Samplers and randomness',
  tags: ['evaluateSampler', 'Sampler', 'range'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/helpers.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
