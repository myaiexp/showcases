// univer example: Dynamic array formulas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dynamic array formulas',
  summary: 'A single formula such as =FILTER(A2:A9, B2:B9>5) spills several rows. The card changes the threshold so the spill grows and shrinks.',
  section: 'Formulas',
  tags: ['setFormula', 'SEQUENCE', 'FILTER', 'UNIQUE'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
