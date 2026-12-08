// monaco-editor example: Brackets and the @brackets token
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brackets and the @brackets token',
  summary: 'The brackets attribute lists open, close and token class; the @brackets action tokenizes them, and a language configuration adds matching and colour pairs.',
  section: 'Monarch',
  tags: ['brackets', '@brackets', 'setLanguageConfiguration', 'bracketPairColorization', 'matchBrackets'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
