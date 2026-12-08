// billboard-js example: Selected Point Radius
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Selected Point Radius',
  summary:
    'point.select.r sets how large a point becomes once it is selected; chart.select() picks points from code, so the card cycles them.',
  section: 'Point',
  tags: ['point.select.r', 'data.selection.enabled', 'chart.select', 'chart.unselect'],
  docs: [
    'repo/src/config/Options/common/point.ts',
    'repo/src/Chart/api/selection.ts',
    'repo/src/config/Options/data/selection.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
