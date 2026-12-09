// ag-charts example: Advanced Theme Across Series Types
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Advanced Theme Across Series Types',
  summary:
    'One custom theme carries a palette, params, common overrides and series specific overrides. The same theme styles a bar chart with labels, a line chart with circle markers and a pie chart with callout labels, legend on the left and padding.',
  section: 'Themes',
  tags: ['theme.overrides', 'bar', 'line', 'pie', 'calloutLabel', 'palette', 'params'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
