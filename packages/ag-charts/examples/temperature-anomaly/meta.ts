// ag-charts example: Temperature Anomaly
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Temperature Anomaly',
  summary:
    'One area series of yearly anomalies, coloured by a style segment: segmentation on the y axis with a segment that stops at 0 fills cool years blue, and the series fill and stroke colour the warm ones red. A smooth line series draws the ten-year mean over it.',
  section: 'Highlights',
  tags: ['area', 'segmentation', 'segments', 'interpolation', 'smooth', 'crossLines'],
  docs: [
    `${D}/style-segments/index.mdoc`,
    `${D}/area-series/index.mdoc`,
    `${D}/line-series/index.mdoc`,
    `${D}/axes-cross-lines/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
