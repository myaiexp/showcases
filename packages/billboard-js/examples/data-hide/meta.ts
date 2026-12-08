// billboard-js example: Data: hide
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: hide',
  summary:
    'data.hide lists series that start hidden. They stay in the legend and chart.show brings them in, so the chart can keep the colour and slot they will have.',
  section: 'Data',
  tags: ['data.hide', 'chart.show', 'chart.hide', 'chart.toggle'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/show.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
