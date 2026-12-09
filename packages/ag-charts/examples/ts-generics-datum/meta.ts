// ag-charts example: Typed Datum Generic
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Typed Datum Generic',
  summary:
    'Passing an interface as the TDatum generic type checks the data records, restricts xKey and yKey to its fields, and gives itemStyler a typed datum. Bars here are coloured by the region field, which the compiler knows is one of three strings.',
  section: 'Chart API',
  tags: ['AgChartOptions', 'TDatum', 'itemStyler', 'TypeScript'],
  docs: [
    `${D}/ts-generics/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
