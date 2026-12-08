// univer example: Formula errors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Formula errors',
  summary: 'A row of formulas that fail in different ways, with the error read back through FRange.getFormulaError and FWorkbook.getAllFormulaError. The card repairs and breaks the divisor.',
  section: 'Formulas',
  tags: ['setFormula', 'getFormulaError', 'getAllFormulaError', 'IFERROR'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
