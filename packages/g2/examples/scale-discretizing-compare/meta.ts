// g2 example: Quantize, quantile and threshold compared
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Quantize, quantile and threshold compared",
  summary:
    'One skewed series of values on a cell grid, colored by a scale you pick. Quantize cuts the range evenly, quantile cuts by count and threshold at fixed points.',
  section: "Scale",
  tags: ['scale', 'quantize', 'quantile', 'threshold', 'cell'],
  docs: [
    'repo/site/docs/manual/core/scale/overview.en.md',
    'repo/site/docs/manual/core/scale/quantize.en.md',
    'repo/site/docs/manual/core/scale/quantile.en.md',
    'repo/site/docs/manual/core/scale/threshold.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
