// billboard-js example: Data: empty.label.text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: empty.label.text',
  summary:
    'When every series is unloaded or hidden, data.empty.label.text puts a message in the empty plot instead of leaving it blank.',
  section: 'Data',
  tags: ['data.empty.label.text', 'chart.unload', 'chart.load'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/load.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
