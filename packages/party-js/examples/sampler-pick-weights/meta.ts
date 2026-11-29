// party-js example: pick with weights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'pick with weights',
  summary:
    'pick(colors, [6, 3, 1]) chooses colours with relative chances. A wrapper around the sampler tallies what it picked, so the caption shows the odds at work.',
  section: 'Samplers and randomness',
  tags: ['pick', 'weights'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/pick.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
