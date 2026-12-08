// monaco-editor example: Diagnostics lists from the worker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Diagnostics lists from the worker',
  summary: 'The worker\'s syntactic, semantic and suggestion diagnostics are fetched directly and listed with their TS codes as you edit.',
  section: 'TypeScript & JavaScript',
  tags: ['getSyntacticDiagnostics', 'getSemanticDiagnostics', 'getSuggestionDiagnostics', 'noUnusedLocals'],
  docs: ['repo/src/languages/features/typescript/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
