// ag-charts example: Replacing Options with update
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Replacing Options with update',
  summary:
    'chart.update takes the full options, so each click swaps the whole chart between two data sets with different series, titles and axes.',
  section: 'Data',
  tags: ['update', 'data', 'series'],
  docs: [
    `${D}/data-configuration/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
