// billboard-js example: Speedometer Gauge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Speedometer Gauge',
  summary:
    'A gauge from 0 to 160 km/h with a needle, range labels around the arc and an arc colour that steps from green to red as the value passes each colour threshold. The title reads the needle value.',
  section: 'Highlights',
  tags: ['gauge', 'gauge.min', 'gauge.max', 'gauge.title', 'arc.needle', 'arc.rangeText', 'arc.cornerRadius', 'color.threshold'],
  docs: [
    'repo/src/config/Options/shape/gauge.ts',
    'repo/src/config/Options/shape/arc.ts',
    'repo/src/config/Options/common/color.ts',
    'repo/src/Chart/api/load.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
