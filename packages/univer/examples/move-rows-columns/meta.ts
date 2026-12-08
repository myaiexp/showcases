// univer example: Move rows and columns
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move rows and columns',
  summary: 'moveRows takes a "1:2" style range and a destination index; moveColumns does the same for "A:B". The labels travel with their lines.',
  section: 'Rows and columns',
  tags: ['moveRows', 'moveColumns', 'getRange'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/row-col-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
