// billboard-js example: Flow Without Dropping Old Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flow Without Dropping Old Data',
  summary:
    'chart.flow() with length 0 slides new points in at the right but keeps the old ones, so the series grows and the x axis widens as it goes.',
  section: 'API',
  tags: ['chart.flow', 'flow.length', 'flow.duration'],
  docs: [
    'repo/src/Chart/api/flow.ts',
    'repo/How-to-implement-realtime-chart?.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
