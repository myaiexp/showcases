// monaco-editor example: TypeScript inlay hint options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'TypeScript inlay hint options',
  summary: 'setInlayHintsOptions chooses parameter-name, variable-type, return-type and enum-value hints that the TypeScript service sends.',
  section: 'TypeScript & JavaScript',
  tags: ['setInlayHintsOptions', 'includeInlayParameterNameHints', 'includeInlayVariableTypeHints', 'inlayHints'],
  docs: ['repo/src/languages/features/typescript/register.ts', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
