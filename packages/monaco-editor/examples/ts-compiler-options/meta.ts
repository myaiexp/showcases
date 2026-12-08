// monaco-editor example: TypeScript compiler options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'TypeScript compiler options',
  summary: 'Toggles for noImplicitAny and strictNullChecks and a target selector call setCompilerOptions; the worker re-checks and the errors listed below change.',
  section: 'TypeScript & JavaScript',
  tags: ['monaco.typescript.typescriptDefaults', 'setCompilerOptions', 'ScriptTarget', 'noImplicitAny', 'strictNullChecks'],
  docs: ['repo/src/languages/features/typescript/register.ts', 'repo/src/vs/monaco.d.ts', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
