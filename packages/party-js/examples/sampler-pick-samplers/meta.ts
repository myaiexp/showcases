// party-js example: Picking between samplers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Picking between samplers',
  summary:
    'pick() of two range() samplers returns the chosen sampler itself, so a wrapper evaluates it with the same ctx. Three in four particles are small, one in four large.',
  section: 'Samplers and randomness',
  tags: ['pick', 'evaluateSampler', 'range'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/pick.ts',
    'repo/src/samplers/helpers.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
