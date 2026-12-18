// billboard-js example: Sales Dashboard
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sales Dashboard',
  summary:
    'One chart, three kinds of series: online and retail revenue stack into bars, the margin is a line on a second y axis, with a target grid line and a shaded Q4 region. Switching the year animates the bars and line to the new numbers.',
  section: 'Highlights',
  tags: ['data.types', 'data.groups', 'data.axes', 'axis.y2', 'grid.y.lines', 'regions', 'data.labels.format', 'load'],
  docs: [
    'repo/src/config/Options/data/data.ts',
    'repo/src/config/Options/data/axis.ts',
    'repo/src/config/Options/axis/y.ts',
    'repo/src/config/Options/axis/y2.ts',
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/common/grid.ts',
    'repo/src/config/Options/common/main.ts',
    'repo/src/config/Options/shape/bar.ts',
    'repo/src/Chart/api/load.ts',
    'repo/MODULE_IMPORTS.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
