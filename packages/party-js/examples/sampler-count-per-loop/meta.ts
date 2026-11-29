// party-js example: Burst count per loop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Burst count per loop',
  summary:
    'A burst count can be a sampler: it runs each time the burst fires with ctx.index set to the loop, so five loops give growing bursts of 4, 12, 20, 28 and 36 particles.',
  section: 'Samplers and randomness',
  tags: ['schedule.loops', 'EmissionBurst.count', 'SamplerContext.index'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/emitter/schedule.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
