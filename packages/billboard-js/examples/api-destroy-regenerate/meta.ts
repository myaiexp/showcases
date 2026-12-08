// billboard-js example: Destroy and Regenerate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Destroy and Regenerate',
  summary:
    'chart.destroy() removes a chart and everything it started, and a new bb.generate() on the same element draws a fresh one, here with new options each time.',
  section: 'API',
  tags: ['chart.destroy', 'bb.generate'],
  docs: [
    'repo/src/Chart/api/chart.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
