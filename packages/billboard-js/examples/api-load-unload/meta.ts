// billboard-js example: Load and Unload in One Call
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load and Unload in One Call',
  summary:
    'chart.load() adds a series, and its unload option removes another in the same call, so the chart animates one swap instead of two; done fires when the data is in.',
  section: 'API',
  tags: ['chart.load', 'load.unload', 'load.done'],
  docs: [
    'repo/src/Chart/api/load.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
