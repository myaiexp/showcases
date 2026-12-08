// billboard-js example: Legend Item Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Legend Item Events',
  summary:
    'legend.item.onclick, onover and onout replace the default behaviour of a legend item; here a click toggles a series and hover isolates one, with each call logged.',
  section: 'Legend',
  tags: ['legend.item.onclick', 'legend.item.onover', 'legend.item.onout', 'chart.focus', 'chart.defocus'],
  docs: [
    'repo/src/config/Options/common/legend.ts',
    'repo/src/Chart/api/focus.ts',
    'repo/src/Chart/api/show.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
