// ag-charts example: Scatter with Two Groups
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Scatter with Two Groups',
  summary:
    'Two scatter series compare heights and weights. xName, yName and title name the axes and series in tooltips and the legend, and each series sets its own marker shape, fill and stroke.',
  section: 'Scatter & Bubble',
  tags: ['scatter', 'shape', 'fill', 'stroke', 'xName', 'yName', 'title'],
  docs: [
    `${D}/scatter-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
