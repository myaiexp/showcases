// ag-charts example: Theme Carousel
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Theme Carousel',
  summary:
    "The same options redrawn under each of the ten stock themes, from 'ag-default' to 'ag-material-dark'. Only the theme option changes: palette, fonts, background, grid lines and legend all follow it.",
  section: 'Highlights',
  tags: ['theme', 'AgChartThemeName', 'ag-default-dark', 'ag-vivid', 'ag-material', 'update'],
  docs: [`${D}/themes/index.mdoc`, `${D}/api-create-update/index.mdoc`],
  provenance: 'pure',
  added: '2026-12-09',
});
