// monaco-editor example: Token rules match by prefix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Token rules match by prefix',
  summary: 'A rule for \'string\' also colours \'string.escape\' and \'comment.doc\' falls under \'comment\', until a longer rule of its own takes over.',
  section: 'Themes',
  tags: ['monaco.editor.defineTheme', 'ITokenThemeRule', 'token', 'string.escape', 'comment.doc'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
