// univer example: Insert and delete cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Insert and delete cells',
  summary: 'insertCells(Dimension.COLUMNS) pushes cells right, insertCells(Dimension.ROWS) pushes them down; deleteCells pulls them back from the opposite side.',
  section: 'Ranges and cells',
  tags: ['insertCells', 'deleteCells', 'Enum.Dimension'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
