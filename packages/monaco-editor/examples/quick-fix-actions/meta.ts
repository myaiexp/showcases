// monaco-editor example: Quick fixes for markers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quick fixes for markers',
  summary: 'setModelMarkers flags every \'teh\', and a code action provider offers \'Change to the\' as a preferred quick fix that edits the text.',
  section: 'Language providers',
  tags: ['monaco.languages.registerCodeActionProvider', 'CodeAction', 'setModelMarkers', 'editor.action.quickFix', 'editor.action.autoFix'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
