// ag-charts example: Reversed Bubble Size Domain
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Reversed Bubble Size Domain',
  summary:
    'Reversing the sizeDomain bounds reverses the mapping, so larger values give smaller bubbles. Here the cheapest ships are the biggest bubbles. A toggle compares the normal and reversed mapping.',
  section: 'Scatter & Bubble',
  tags: ['bubble', 'sizeDomain', 'minSize', 'maxSize'],
  docs: [
    `${D}/bubble-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
