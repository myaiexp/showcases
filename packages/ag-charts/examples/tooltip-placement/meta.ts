// ag-charts example: Tooltip Placement
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Placement',
  summary:
    'tooltip.position.placement puts the tooltip above, below, left or right of the hovered point, and an array lists fallbacks used when the first choice does not fit. A control (or a timer in the card) switches the value.',
  section: 'Interactivity',
  tags: ['tooltip.position.placement', 'anchorTo'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
