// monaco-editor example: Brackets and auto-closing pairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brackets and auto-closing pairs',
  summary: 'A language configuration declares brackets, autoClosingPairs (including two-character pairs and a notIn rule) and surroundingPairs that wrap a selection.',
  section: 'Monarch',
  tags: ['monaco.languages.setLanguageConfiguration', 'LanguageConfiguration', 'autoClosingPairs', 'surroundingPairs', 'brackets'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
