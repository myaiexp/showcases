// univer example: Game of Life in formulas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Game of Life in formulas',
  summary:
    'Conway’s Life where the formula engine does the work: a hidden sheet holds one IF/SUM formula per cell over its 3×3 block on the board, and each tick waits for onCalculationResultApplied, copies that sheet onto the board, and a highlight rule paints the live cells.',
  section: 'Highlights',
  tags: ['setValues', 'getValues', 'hideSheet', 'onCalculationResultApplied', 'whenNumberEqualTo', 'setNumberFormat'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
