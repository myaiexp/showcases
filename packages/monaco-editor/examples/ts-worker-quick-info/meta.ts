// monaco-editor example: Quick info from the worker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quick info from the worker',
  summary: 'Each cursor move asks the TypeScript worker for getQuickInfoAtPosition and prints the type text it returns.',
  section: 'TypeScript & JavaScript',
  tags: ['monaco.typescript.getTypeScriptWorker', 'getQuickInfoAtPosition', 'getOffsetAt', 'onDidChangeCursorPosition'],
  docs: ['repo/src/languages/features/typescript/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
