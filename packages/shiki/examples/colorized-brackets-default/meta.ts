// shiki example: transformerColorizedBrackets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerColorizedBrackets',
  summary:
    'transformerColorizedBrackets colours each bracket by its nesting depth with the palette of the active theme, as VS Code does, so matching pairs are easy to find. The same function is shown with and without the transformer; no options are needed.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'bracket pairs', 'nesting'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
