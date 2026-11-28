// g2 example: chart.getDataByXY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "chart.getDataByXY",
  summary:
    'Moving over the chart reports the data under the pointer. getDataByXY turns a canvas position into the matching tooltip data; the shared option includes every series at that x.',
  section: "Core Concepts",
  tags: ['getDataByXY', 'shared', 'tooltip', 'getContainer'],
  docs: [
    'repo/site/docs/manual/api/index.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
