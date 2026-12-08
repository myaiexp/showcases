// monaco-editor example: A hand-written tokens provider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A hand-written tokens provider',
  summary: 'setTokensProvider with a tokenize function and a cloneable state colours #tags and @mentions line by line, without Monarch.',
  section: 'Monarch',
  tags: ['monaco.languages.setTokensProvider', 'TokensProvider', 'IState', 'IToken'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
