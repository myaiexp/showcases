// party-js example: Ring with ctx.batch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ring with ctx.batch',
  summary:
    'A position sampler reads ctx.batch.index and ctx.batch.size to put the particles of a burst on a perfect ring. A slider changes how many there are, and the sampler falls back to a batch of one when ctx.batch is absent.',
  section: 'Samplers and randomness',
  tags: ['SamplerContext.batch', 'particleInit.position'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/types.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
