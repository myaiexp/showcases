// g2 example: Threshold scale heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Threshold scale heatmap",
  summary:
    'Salaries cut at thresholds you choose. domain lists the cut points, and range holds one more color than there are cuts.',
  section: "Scale",
  tags: ['scale', 'threshold', 'domain', 'range', 'cell'],
  docs: [
    'repo/site/docs/manual/core/scale/threshold.en.md',
    'repo/site/docs/manual/core/scale/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
