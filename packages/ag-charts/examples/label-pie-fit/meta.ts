// ag-charts example: Pie Label Fitting
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Pie Label Fitting',
  summary:
    'Pie and donut series fit their callout and sector labels with the same options: maxWidth, wrapping, truncate and minimumFontSize. The sliders and toggle show the labels wrapping, shrinking and truncating.',
  section: 'Data Elements',
  tags: ['calloutLabel', 'sectorLabel', 'maxWidth', 'minimumFontSize'],
  docs: [
    `${D}/series-labels/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
