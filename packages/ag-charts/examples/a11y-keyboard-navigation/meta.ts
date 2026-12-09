// ag-charts example: Keyboard Navigation
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Keyboard Navigation',
  summary:
    'Tab moves focus through the chart parts, the arrow keys move between bars and series, and Enter or Space triggers the click listener on the focused bar. The title has a click listener, so it joins the tab order.',
  section: 'Interactivity',
  tags: ['keyboard', 'accessibility', 'listeners', 'seriesNodeClick'],
  docs: [
    `${D}/accessibility/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
