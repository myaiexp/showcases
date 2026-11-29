// party-js example: Custom rng
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom rng',
  summary:
    'A burst with the built-in generator beside one given an rng that can only answer in sixths, which takes precedence over seed. Angles, sizes and hues all draw from it and come out in steps.',
  section: 'Samplers and randomness',
  tags: ['rng', 'seed', 'Rng'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/types.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
