// ag-charts example: RTL from the dir Attribute
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'RTL from the dir Attribute',
  summary:
    'When the chart container or an ancestor carries dir="rtl", AG Charts detects it and lays out right to left without enableRtl being set. Two charts share one data set, one in a plain container and one in a dir="rtl" container.',
  section: 'Layout & Styling',
  tags: ['dir', 'enableRtl', 'container'],
  docs: [
    `${D}/rtl/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
