// ag-charts example: Tooltip Arrow
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Arrow',
  summary:
    'The tooltip arrow points at the exact data point. Setting tooltip.showArrow to false removes it, and the toggle in the full view (a timer in the card) flips it.',
  section: 'Interactivity',
  tags: ['tooltip.showArrow'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
