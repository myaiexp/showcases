// ag-charts example: CSS Variable Colours
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'CSS Variable Colours',
  summary:
    'Series fills and theme params can be CSS variables such as var(--demo-online). The chart watches them, so changing the variables on its container recolours the whole chart without calling update.',
  section: 'Layout & Styling',
  tags: ['var(--name)', 'theme.params', 'fill'],
  docs: [
    `${D}/colours/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
