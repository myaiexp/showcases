// monaco-editor example: getSupportedActions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "getSupportedActions",
  summary: "editor.getSupportedActions lists every action the editor can run now; click one to run it on the text.",
  section: "Actions & commands",
  tags: ['getSupportedActions', 'IEditorAction', 'getAction', 'run', 'isSupported'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
