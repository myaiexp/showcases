// ag-charts example: Custom HTML Tooltip
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom HTML Tooltip',
  summary:
    'Returning an HTML string from the tooltip renderer replaces the default template entirely. This one builds a small card from the datum and tints it with the bar fill the renderer receives.',
  section: 'Interactivity',
  tags: ['tooltip.renderer', 'html', 'fill'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
