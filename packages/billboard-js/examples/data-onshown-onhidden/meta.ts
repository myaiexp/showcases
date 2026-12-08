// billboard-js example: Data: onshown and onhidden
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Data: onshown and onhidden',
  summary:
    'data.onshown and data.onhidden are called with the ids of series that were just shown or hidden, by the legend or by chart.show and chart.hide.',
  section: 'Data',
  tags: ['data.onshown', 'data.onhidden', 'chart.toggle'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/Chart/api/show.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
