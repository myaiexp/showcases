// monaco-editor example: The lib compiler option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The lib compiler option',
  summary: 'Choosing lib es5, es2015 + dom or es2022 + dom decides whether Map, Array.at, document and Promise type-check.',
  section: 'TypeScript & JavaScript',
  tags: ['setCompilerOptions', 'lib', 'CompilerOptions'],
  docs: ['repo/src/languages/features/typescript/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
