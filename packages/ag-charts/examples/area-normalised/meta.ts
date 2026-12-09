// ag-charts example: Normalised Area
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Normalised Area',
  summary:
    'Stacked areas with normalizedTo 1000 rescale so every month sums to 1000, turning the chart into a share-of-total view. Any non-zero value works.',
  section: 'Area',
  tags: ['area', 'stacked', 'normalizedTo'],
  docs: [
    `${D}/area-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
