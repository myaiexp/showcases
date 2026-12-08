// billboard-js example: Point Focus Expand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Point Focus Expand',
  summary:
    'point.focus.expand makes the point under the pointer grow to a chosen radius; here it swells to 10 pixels, and a toggle turns the effect off.',
  section: 'Point',
  tags: ['point.focus.expand.enabled', 'point.focus.expand.r', 'chart.tooltip.show'],
  docs: [
    'repo/src/config/Options/common/point.ts',
    'repo/src/Chart/api/tooltip.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
