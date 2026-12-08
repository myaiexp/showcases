// univer example: Register a custom function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Register a custom function',
  summary: 'FFormula.registerFunction registers a JavaScript function under a name. A cell can then use =CUSTOMSUM(A1,A2) like a built-in, and the disposable unregisters it.',
  section: 'Formulas',
  tags: ['getFormula', 'registerFunction', 'calculationEnd', 'setFormula'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/formula-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
