// monaco-editor example: Imports between models and extra libs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Imports between models and extra libs',
  summary: 'main.ts imports a function from the model shapes.ts and a module declared by an extra lib; renaming the export in one model breaks the import in the other.',
  section: 'TypeScript & JavaScript',
  tags: ['addExtraLib', 'setEagerModelSync', 'createModel', 'ModuleResolutionKind', 'monaco.Uri'],
  docs: ['repo/src/languages/features/typescript/register.ts', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
