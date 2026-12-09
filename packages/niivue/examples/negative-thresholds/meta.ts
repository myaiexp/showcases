// niivue example: Negative Thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Negative Thresholds',
  summary:
    'Negative statistics get their own range and colormap. cal_minNeg and cal_maxNeg bound it, colormapNegative colours it, and here one slider sets both thresholds so you see activations in warm and deactivations in winter.',
  section: 'Thresholding',
  tags: ['colormapNegative', 'cal_minNeg', 'cal_maxNeg', 'cal_min', 'cal_max', 'winter'],
  docs: ['repo/packages/docs/docs/thresholding.mdx', 'repo/packages/docs/docs/colormaps2.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
