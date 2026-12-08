// monaco-editor example: Editor colours without token rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Editor colours without token rules',
  summary: 'A theme with an empty rules list repaints only the editor chrome: background, selection, line highlight, bracket match and cursor.',
  section: 'Themes',
  tags: ['monaco.editor.defineTheme', 'IStandaloneThemeData', 'colors', 'rules', 'editorBracketMatch.background'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
