// ag-charts example: Per-Series Data
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Per-Series Data',
  summary:
    'Each bar series declares its own data array, which overrides the chart-level data for that series only. The two arrays hold different fields yet share the year categories.',
  section: 'Data',
  tags: ['series.data', 'xKey', 'yKey'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
