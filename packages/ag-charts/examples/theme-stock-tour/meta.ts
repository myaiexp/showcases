// ag-charts example: Stock Themes Tour
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Stock Themes Tour',
  summary:
    'The theme option takes the name of one of ten stock themes, light and dark variants of ag-default, ag-sheets, ag-polychroma, ag-vivid and ag-material. A select picks one and the card steps through them.',
  section: 'Themes',
  tags: ['theme', 'ag-default', 'ag-sheets', 'ag-polychroma', 'ag-vivid', 'ag-material'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
