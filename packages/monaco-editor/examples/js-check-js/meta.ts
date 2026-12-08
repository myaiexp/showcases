// monaco-editor example: Type-checking JavaScript with checkJs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Type-checking JavaScript with checkJs',
  summary: 'javascriptDefaults with allowJs and checkJs reads JSDoc types in a plain .js model and reports the calls and values that do not match.',
  section: 'TypeScript & JavaScript',
  tags: ['monaco.typescript.javascriptDefaults', 'checkJs', 'allowJs', 'setDiagnosticsOptions'],
  docs: ['repo/src/languages/features/typescript/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
