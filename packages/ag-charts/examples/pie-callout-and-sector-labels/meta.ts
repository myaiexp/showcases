// ag-charts example: Pie Callout and Sector Labels
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Pie Callout and Sector Labels',
  summary:
    'Callout labels sit beside each sector on a callout line and sector labels sit inside it. calloutLabelKey and sectorLabelKey pick the fields, sectorLabel styles the text, and calloutLabel.minAngle 0 shows labels even for empty sectors.',
  section: 'Pie & Donut',
  tags: ['pie', 'calloutLabelKey', 'sectorLabelKey', 'sectorLabel', 'calloutLabel.minAngle', 'formatter'],
  docs: [
    `${D}/pie-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
