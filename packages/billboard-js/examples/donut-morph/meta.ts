// billboard-js example: Shape Morph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shape Morph',
  summary:
    'The same three series redrawn as bar, area-spline, step, line, donut and pie: chart.load() with only a type keeps the data and animates it into the new shape.',
  section: 'Highlights',
  tags: ['load', 'load.type', 'bar', 'area-spline', 'step', 'donut', 'donut.title', 'donut.padAngle', 'pie'],
  docs: [
    'repo/src/Chart/api/load.ts',
    'repo/MODULE_IMPORTS.md',
    'repo/src/config/Options/shape/donut.ts',
    'repo/src/config/Options/shape/pie.ts',
    'repo/src/config/Options/common/main.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
