// shiki example: Per-language overrides with langs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-language overrides with langs',
  summary:
    'The langs option holds settings for single languages that replace the base ones: here TypeScript colours only parentheses while every other language keeps all pairs. The same code is highlighted as ts and as js, and only the ts rendering follows the override.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'langs', 'ColorizedBracketsLangConfig'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts', 'repo/packages/colorized-brackets/src/types.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
