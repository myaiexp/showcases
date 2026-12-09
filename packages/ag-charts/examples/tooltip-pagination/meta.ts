// ag-charts example: Tooltip Pagination
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Pagination',
  summary:
    'Overlapping bubbles put several data points under the pointer. With tooltip.pagination on, the tooltip counts them and a click cycles through each one in turn.',
  section: 'Interactivity',
  tags: ['tooltip.pagination', 'bubble'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
