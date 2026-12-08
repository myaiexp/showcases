// monaco-editor example: Go to definition and peek
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Go to definition and peek',
  summary: 'A definition provider finds the def line of a name, so F12 jumps there and Alt+F12 opens the definition in an inline peek view.',
  section: 'Language providers',
  tags: ['monaco.languages.registerDefinitionProvider', 'DefinitionProvider', 'editor.action.peekDefinition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
