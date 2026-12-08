// monaco-editor example: Attributes inside regexes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Attributes inside regexes',
  summary: 'Regex attributes such as @escapes and @symbols are written once on the language and used in rules; valid and invalid string escapes get different tokens.',
  section: 'Monarch',
  tags: ['@escapes', '@symbols', 'string.escape', 'IMonarchLanguage'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
