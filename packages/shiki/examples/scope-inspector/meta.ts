// shiki example: Scope inspector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scope inspector',
  summary:
    'Point at any token to see the TextMate scopes the grammar gave it, from source.ts down to the most specific, and which rule of the Dark+ theme coloured it. With includeExplanation, codeToTokens returns this for every token, the same data VS Code\'s scope inspector shows.',
  section: 'Highlights',
  tags: ['codeToTokens', 'includeExplanation', 'explanation', 'scopeName', 'themeMatches'],
  docs: ['repo/packages/types/src/tokens.ts', 'repo/docs/guide/install.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
