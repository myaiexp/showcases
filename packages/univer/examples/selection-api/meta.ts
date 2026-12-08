// univer example: Control the selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Control the selection',
  summary: 'The selection is an array of ranges. activate() and setActiveSelection() set it; getSelection() reads the active range and the primary cell, updatePrimaryCell() moves the cell inside it.',
  section: 'Ranges and cells',
  tags: ['activate', 'setActiveSelection', 'getSelection', 'getActiveRange', 'getCurrentCell', 'updatePrimaryCell'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
