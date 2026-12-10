// shiki example: Bracket colours follow the theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bracket colours follow the theme',
  summary:
    'Every bundled theme has its own bracket palette, so the transformer needs no configuration to match it. The same code is coloured under five themes, and the nesting depths pick up different colours in each.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'theme'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
