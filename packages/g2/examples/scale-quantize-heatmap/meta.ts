// g2 example: Quantize scale heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Quantize scale heatmap",
  summary:
    'The same salaries split by a quantize scale into three equal-width value ranges. A few big salaries stretch the top band, so most cells fall into the first.',
  section: "Scale",
  tags: ['scale', 'quantize', 'cell', 'range', 'color'],
  docs: [
    'repo/site/docs/manual/core/scale/quantize.en.md',
    'repo/site/docs/manual/core/scale/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
