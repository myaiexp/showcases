// ag-charts example: Fixed Pixel Width Bars
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Fixed Pixel Width Bars',
  summary:
    'The width option fixes each bar at a pixel width instead of sizing it to the category band. The slider changes the width; the bars stay the same size when the chart is resized and clip once they exceed the space.',
  section: 'Bar',
  tags: ['bar', 'width'],
  docs: [
    `${D}/bar-series/index.mdoc`,
    `${D}/bars/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
