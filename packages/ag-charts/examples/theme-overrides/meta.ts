// ag-charts example: Theme Overrides
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Theme Overrides',
  summary:
    'overrides mirrors the chart options. Items in overrides.common apply to every chart type, while overrides.bar.series sets defaults for bar series only. Here the title is larger and the bars get labels and a stroke from the theme.',
  section: 'Themes',
  tags: ['theme.overrides', 'common', 'bar', 'series'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
