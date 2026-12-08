// monaco-editor example: @rematch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: '@rematch',
  summary: 'After a number a unit state looks for px, em or %; anything else ends the state with @rematch and is read again by the root state.',
  section: 'Monarch',
  tags: ['@rematch', 'next', '@pop', 'tokenizer'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
