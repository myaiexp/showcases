// ag-charts example: Interactive Tooltip
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Interactive Tooltip',
  summary:
    'With series tooltip.interaction.enabled set to true the tooltip stays open while the pointer is over it, so text can be selected and links clicked. The renderer returns a link to show the difference.',
  section: 'Interactivity',
  tags: ['tooltip.interaction.enabled', 'renderer'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
