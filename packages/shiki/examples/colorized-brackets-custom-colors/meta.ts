// shiki example: Custom bracket colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom bracket colours',
  summary:
    'The themes option maps a theme name to a list of CSS colours: one per nesting level, and the last for a mismatched bracket. Three palettes override dark-plus on code that has one unmatched closing parenthesis, which gets the final colour.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'themes', 'custom colours', 'mismatched bracket'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts', 'repo/packages/colorized-brackets/src/types.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
