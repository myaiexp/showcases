// party-js example: A custom sampler with ctx.index
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom sampler with ctx.index',
  summary:
    'A plain function (ctx) => value is a sampler. ctx.index alternates sizes and colours between particles of one burst.',
  section: 'Samplers and randomness',
  tags: ['SamplerFn', 'SamplerContext.index'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/types.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
