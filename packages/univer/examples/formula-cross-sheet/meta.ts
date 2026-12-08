// univer example: Cross-sheet and 3D references
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cross-sheet and 3D references',
  summary: 'A summary sheet totals cells on other sheets with Jan!B2 style references and a 3D range across Jan:Mar. Changing a month recalculates the summary.',
  section: 'Formulas',
  tags: ['setFormula', 'cross-sheet reference', '3D reference', 'insertSheet'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
