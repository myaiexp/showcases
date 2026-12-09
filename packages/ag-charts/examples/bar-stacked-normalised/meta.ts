// ag-charts example: Stacked and Normalised Bars
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Stacked and Normalised Bars',
  summary:
    'stacked true piles the series into one column per category, and normalizedTo rescales every column to the same total, here 100, so the columns show shares. A toggle switches the normalisation on and off.',
  section: 'Bar',
  tags: ['bar', 'stacked', 'normalizedTo'],
  docs: [
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
