// shiki example: Colorized brackets with dual themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colorized brackets with dual themes',
  summary:
    'With a light and a dark theme at once, the transformer writes both bracket colours as CSS variables on each token, so one rendering serves both modes. A toggle flips which variable the page uses and the brackets change palette with no new highlighting.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'themes', 'defaultColor', 'dual themes', '--shiki-light', '--shiki-dark'],
  docs: [
    'repo/docs/packages/colorized-brackets.md',
    'repo/docs/guide/dual-themes.md',
    'repo/packages/colorized-brackets/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
