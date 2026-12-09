// ag-charts example: Removing the Minimum Size
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Removing the Minimum Size',
  summary:
    'An auto-sized chart never gets smaller than 300px in either direction. Setting minHeight and minWidth to 0 removes that floor, so a short container gives a short chart. The toggle and the container height slider show both behaviours.',
  section: 'Layout & Styling',
  tags: ['minHeight', 'minWidth'],
  docs: [
    `${D}/layout/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
