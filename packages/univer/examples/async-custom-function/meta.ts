// univer example: Register an async function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Register an async function',
  summary: 'FFormula.registerAsyncFunction registers a function that returns a Promise, so a formula can wait on asynchronous work and fill its cell when it settles.',
  section: 'Formulas',
  tags: ['getFormula', 'registerAsyncFunction', 'setFormula'],
  docs: [
    'pages/docs-univer-ai/reference/facade/formula-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
