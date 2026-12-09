// ag-charts example: Stack Groups with a Shared Legend
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Stack Groups with a Shared Legend',
  summary:
    'Two stack groups hold the same three products. Series that share a legendItemName share one legend entry, so a single click on the legend hides that product in both stacks at once.',
  section: 'Bar',
  tags: ['bar', 'stackGroup', 'legendItemName'],
  docs: [
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
