// ag-charts example: Tooltip Symbol
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Symbol',
  summary:
    'The renderer\'s symbol field replaces the coloured marker and line in the tooltip with a star and a dashed orange line. A toggle (or a timer in the card) switches back to the series defaults on the next hover.',
  section: 'Interactivity',
  tags: ['tooltip.renderer', 'symbol', 'marker', 'line'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
