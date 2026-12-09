// ag-charts example: Basic Combination Chart
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Basic Combination Chart',
  summary:
    'A bar series and a line series share one chart, and the line is bound to a second y axis on the right with yKeyAxis. The axes option gives each axis its position and title.',
  section: 'Getting Started',
  tags: ['series', 'bar', 'line', 'yKeyAxis', 'axes'],
  docs: [
    `${D}/create-a-basic-chart/index.mdoc`,
    `${D}/axes-secondary/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
