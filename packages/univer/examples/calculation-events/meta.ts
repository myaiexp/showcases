// univer example: Calculation events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Calculation events',
  summary: 'executeCalculation recalculates every formula; FFormula reports calculationStart, calculationEnd and the moment results are applied. The log shows the order.',
  section: 'Formulas',
  tags: ['executeCalculation', 'calculationStart', 'calculationEnd', 'calculationResultApplied', 'onCalculationResultApplied', 'stopCalculation'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
