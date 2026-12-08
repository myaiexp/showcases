// monaco-editor example: Emitted JavaScript from the worker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Emitted JavaScript from the worker',
  summary: 'getTypeScriptWorker and getEmitOutput compile the model on every edit and show the JavaScript beside it; the target switch changes the output.',
  section: 'TypeScript & JavaScript',
  tags: ['monaco.typescript.getTypeScriptWorker', 'getEmitOutput', 'EmitOutput', 'ScriptTarget'],
  docs: ['repo/src/languages/features/typescript/register.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
