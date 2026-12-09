// ag-charts example: Tooltip Modes
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Modes',
  summary:
    'A three-series line chart is drawn with tooltip.mode set to single, shared and compact. Shared merges every series at the hovered x value, single shows one series, and compact trims the fields and padding.',
  section: 'Interactivity',
  tags: ['tooltip.mode', 'single', 'shared', 'compact'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
