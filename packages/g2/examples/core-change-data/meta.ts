// g2 example: chart.changeData
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "chart.changeData",
  summary:
    'A bar chart that takes new data without being rebuilt. changeData replaces the data and re-renders, and the bars animate from the old values to the new.',
  section: "Core Concepts",
  tags: ['changeData', 'render', 'update'],
  docs: [
    'repo/site/docs/manual/api/index.en.md',
    'repo/site/docs/manual/core/chart/chart-lifecycle.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
