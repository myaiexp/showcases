// univer example: Circular references and iteration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Circular references and iteration',
  summary: 'Two cells refer to each other. setCalculationSettings switches iterativeCalculation (with maxIterations and maxChange) and the card reads A2 and A3 after each recalculation; getCircularReferences lists the cycle.',
  section: 'Formulas',
  tags: ['setCalculationSettings', 'getCalculationSettings', 'getCircularReferences', 'executeCalculation'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
