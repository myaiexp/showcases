// shiki example: scopesAllowList and scopesDenyList
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'scopesAllowList and scopesDenyList',
  summary:
    'A bracket pair can be limited by TextMate scope. The angle bracket pair only colours type parameters by default; with no scope list the less-than and greater-than operators of a comparison are coloured too, and a scopesDenyList names the relational operator scope to exclude them again.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'scopesAllowList', 'scopesDenyList', 'TextMate scopes'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts', 'repo/packages/colorized-brackets/src/types.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
