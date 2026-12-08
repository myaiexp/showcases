// monaco-editor example: TypeScript diagnostics options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'TypeScript diagnostics options',
  summary: 'setDiagnosticsOptions switches semantic, syntax and suggestion checks off one by one and can ignore a single error code.',
  section: 'TypeScript & JavaScript',
  tags: ['setDiagnosticsOptions', 'noSemanticValidation', 'noSyntaxValidation', 'noSuggestionDiagnostics', 'diagnosticCodesToIgnore'],
  docs: ['repo/src/languages/features/typescript/register.ts', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
