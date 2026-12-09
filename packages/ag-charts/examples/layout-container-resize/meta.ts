// ag-charts example: Chart Follows Its Container
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Chart Follows Its Container',
  summary:
    'Without width or height the chart watches its container and lays itself out again when the container changes size. Sliders resize the container, and the series area absorbs the change while the legend and axes keep their size.',
  section: 'Layout & Styling',
  tags: ['container', 'auto-size', 'resize'],
  docs: [
    `${D}/layout/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
