// ag-charts example: Quick Start Bar
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Quick Start Bar',
  summary:
    'A bar chart from nothing but a data array and one series that names its xKey and yKey. Every other option, including the axes, comes from the defaults.',
  section: 'Getting Started',
  tags: ['data', 'series', 'xKey', 'yKey'],
  docs: [
    `${D}/quick-start/index.mdoc`,
    `${D}/create-a-basic-chart/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
