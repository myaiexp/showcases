// monaco-editor example: Formatting JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Formatting JSON',
  summary: 'The JSON service\'s document formatter turns one minified line into indented text, following the editor\'s tabSize.',
  section: 'JSON, CSS & HTML',
  tags: ['editor.action.formatDocument', 'tabSize', 'monaco.json.jsonDefaults'],
  docs: ['repo/src/languages/features/json/register.ts', 'repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
