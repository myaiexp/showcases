// monaco-editor example: Keywords with cases
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keywords with cases',
  summary: 'One identifier rule uses cases to sort words into keywords, types, builtins, constants matched by a regex, and plain identifiers.',
  section: 'Monarch',
  tags: ['cases', '@keywords', '@default', 'typeKeywords', 'IMonarchLanguage'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
