// ag-charts example: Cross Lines in a Theme
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Cross Lines in a Theme',
  summary:
    'Theme overrides style every cross line on number axes at once, with separate defaults for the line and range types. Each cross line can still override them.',
  section: 'Axes',
  tags: ['theme.overrides', 'crossLines'],
  docs: [
    `${D}/axes-cross-lines/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
