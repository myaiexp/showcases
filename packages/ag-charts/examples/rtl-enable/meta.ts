// ag-charts example: Right-to-Left Layout
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Right-to-Left Layout',
  summary:
    'enableRtl true switches the chart to right-to-left layout: the legend is mirrored, the series run from the right, and Arabic text is shaped correctly. Axis positions stay as configured. A toggle compares it with left-to-right.',
  section: 'Layout & Styling',
  tags: ['enableRtl', 'rtl', 'localeText'],
  docs: [
    `${D}/rtl/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
