// univer example: Merge cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Merge cells',
  summary: 'merge() joins a block, mergeAcross() joins each row and mergeVertically() each column. isMerged and getMergedRanges report the result.',
  section: 'Ranges and cells',
  tags: ['merge', 'mergeAcross', 'mergeVertically', 'breakApart', 'isMerged', 'getMergedRanges'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
