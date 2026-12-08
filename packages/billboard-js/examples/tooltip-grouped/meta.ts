// billboard-js example: Grouped Tooltip
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grouped Tooltip',
  summary:
    'tooltip.grouped true lists every series at the hovered x in one tooltip; false shows only the point under the pointer. The toggle switches them.',
  section: 'Tooltip',
  tags: ['tooltip.grouped', 'chart.tooltip.show'],
  docs: [
    'repo/src/config/Options/common/tooltip.ts',
    'repo/src/Chart/api/tooltip.ts',
    'repo/How-tooltip-behaves-on-grouped-option?.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
