// ag-charts example: Stack Groups
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Stack Groups',
  summary:
    'Series with the same stackGroup stack together, and different groups sit side by side. The device series stack in one column and the other series stack in a second column beside it. Series without a group stack together by default.',
  section: 'Bar',
  tags: ['bar', 'stackGroup', 'legendItemName'],
  docs: [
    `${D}/bar-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
