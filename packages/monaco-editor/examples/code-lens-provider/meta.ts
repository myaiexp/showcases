// monaco-editor example: Code lenses that run a command
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Code lenses that run a command',
  summary: 'A code lens provider puts a Run link above each task line; a click calls a command registered with registerCommand.',
  section: 'Language providers',
  tags: ['monaco.languages.registerCodeLensProvider', 'CodeLens', 'monaco.editor.registerCommand', 'codeLens'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
