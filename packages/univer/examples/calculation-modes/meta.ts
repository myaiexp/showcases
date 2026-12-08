// univer example: Initial calculation mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Initial calculation mode',
  summary: 'The snapshot carries stale cached results. The preset option formula.initialFormulaComputing (NO_CALCULATION here) decides what is computed on load, and executeCalculation then recomputes everything. WHEN_EMPTY is the default and FORCED recomputes all on load.',
  section: 'Formulas',
  tags: ['initialFormulaComputing', 'CalculationMode', 'executeCalculation', 'setInitialFormulaComputing'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
