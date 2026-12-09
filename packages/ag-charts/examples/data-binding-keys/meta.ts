// ag-charts example: Binding Data to Series
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Binding Data to Series',
  summary:
    'Two bar series read different fields from one shared data array. Each series names the field it plots with yKey, and both share the xKey that decides the categories.',
  section: 'Data',
  tags: ['data', 'xKey', 'yKey', 'yName'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
