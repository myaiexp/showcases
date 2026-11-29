// party-js example: Fixed value vs sampler
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fixed value vs sampler',
  summary:
    'Two identical bursts side by side: size 10 gives every particle the same size, while size range(4, 16) is a sampler called once per particle.',
  section: 'Samplers and randomness',
  tags: ['createEffect', 'range', 'Sampler', 'size'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/types.ts',
    'repo/src/samplers/numeric.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
