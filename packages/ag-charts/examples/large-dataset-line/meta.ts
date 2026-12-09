// ag-charts example: Large Dataset Line
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Large Dataset Line',
  summary:
    'A single line series draws one hundred thousand points and still follows the pointer for tooltips. Nothing is configured beyond the series itself.',
  section: 'Data',
  tags: ['line', 'large data'],
  docs: [
    `${D}/large-dataset-interactivity/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
