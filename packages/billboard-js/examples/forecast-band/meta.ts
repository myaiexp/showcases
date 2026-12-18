// billboard-js example: Forecast Band
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Forecast Band',
  summary:
    'Two years of actual demand as a spline, then a year of forecast as an area-spline-range: each value is [high, mid, low], so the band widens with distance. A dashed data region marks the forecast line and an x region shades the future.',
  section: 'Highlights',
  tags: ['area-spline-range', 'spline', 'data.regions', 'regions', 'timeseries', 'load'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/config/Options/data/axis.ts',
    'repo/src/config/Options/common/main.ts',
    'repo/src/config/Options/shape/line.ts',
    'repo/MODULE_IMPORTS.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
