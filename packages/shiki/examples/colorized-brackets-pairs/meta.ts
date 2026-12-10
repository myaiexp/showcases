// shiki example: bracketPairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'bracketPairs',
  summary:
    'bracketPairs lists which opener and closer pairs get coloured; the default covers square, curly, round and angle brackets in TypeScript types. Restrict it to one pair and only that kind is coloured, so you can focus on braces or parentheses alone.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'bracketPairs', 'opener', 'closer'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts', 'repo/packages/colorized-brackets/src/types.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
