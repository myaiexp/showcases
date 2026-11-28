// g2 example: Pow scale with custom interpolate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pow scale with custom interpolate",
  summary:
    'The same bars with an interpolate function on the y scale that eases the mapping quadratically, instead of the default straight-line interpolation.',
  section: "Scale",
  tags: ['scale', 'pow', 'interpolate', 'exponent', 'range'],
  docs: [
    'repo/site/docs/manual/core/scale/pow.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
