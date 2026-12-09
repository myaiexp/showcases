// ag-charts example: Highlight State in a Styler
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Highlight State in a Styler',
  summary:
    'Every styler receives params.highlightState. Here the bar labels are hidden until a series is hovered, the hovered series shows its labels, and the hovered item is drawn in bold.',
  section: 'Interactivity',
  tags: ['highlightState', 'label.itemStyler', 'highlighted-series', 'highlighted-item'],
  docs: [
    `${D}/series-highlighting/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
