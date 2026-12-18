// univer example: Mortgage what-if
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mortgage what-if',
  summary:
    'Loan, rate and term in three cells drive PMT and a 360-month amortization schedule of chained formulas; sliders rewrite the inputs, and a data bar and colour scale show the balance and interest falling.',
  section: 'Highlights',
  tags: ['setValues', 'PMT', 'setNumberFormat', 'setDataBar', 'setColorScale', 'setFrozenRows', 'getDisplayValue'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/numfmt-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
