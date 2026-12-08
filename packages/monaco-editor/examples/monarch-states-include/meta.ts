// monaco-editor example: Monarch states and include
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Monarch states and include',
  summary: 'Rules move between root, string and comment states with next and @pop, and an include shares the whitespace rules; an unclosed comment runs to the end.',
  section: 'Monarch',
  tags: ['tokenizer', 'next', '@pop', 'include', 'IMonarchLanguage'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
