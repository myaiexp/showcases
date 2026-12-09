// ag-charts example: Theme Palette
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Theme Palette',
  summary:
    'A palette is the list of colours used for the data. The theme\'s fills and strokes replace the base palette, so each series takes the next entry, and when there are more series than colours the list repeats.',
  section: 'Themes',
  tags: ['theme.palette', 'fills', 'strokes'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
