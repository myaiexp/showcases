// party-js example: spread vs range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'spread vs range',
  summary:
    'Two fans of the same burst choose an angle between 50 and 130 degrees. range() leaves clumps and gaps, spread() gives each particle of the batch its own slice so the fan is even. A slider changes the batch size.',
  section: 'Samplers and randomness',
  tags: ['spread', 'range', 'SamplerContext.batch', 'schedule.bursts'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/numeric.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
