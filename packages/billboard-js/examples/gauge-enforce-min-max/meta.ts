// billboard-js example: Gauge: enforceMinMax
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gauge: enforceMinMax',
  summary:
    'Values outside min and max normally draw outside the arc\'s scale. gauge.enforceMinMax draws a value under min as empty and clamps a value over max to the full arc.',
  section: 'Gauge',
  tags: ['gauge.enforceMinMax', 'gauge.min', 'gauge.max'],
  docs: [
    'repo/src/config/Options/shape/gauge.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
