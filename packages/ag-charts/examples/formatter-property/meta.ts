// ag-charts example: Property Formatters
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Property Formatters',
  summary:
    'The chart formatter can be an object keyed by data property. x, y and size each format their key wherever it appears, and label tells series labels apart from tooltips by source.',
  section: 'Data Elements',
  tags: ['formatter.x', 'formatter.y', 'formatter.size', 'formatter.label'],
  docs: [
    `${D}/formatters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
