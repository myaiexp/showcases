// party-js example: Seeded effect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seeded effect',
  summary:
    'Three bursts with the same options: the two with seed 7 are identical, the unseeded one is new each time. All randomness comes from ctx.rng, so the fixed 1/120 s simulation repeats exactly.',
  section: 'Samplers and randomness',
  tags: ['seed', 'createEffect', 'SamplerContext.rng'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/emitter/spawn.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
