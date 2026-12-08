// quickdraw example: Theme Attribute
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Theme Attribute',
  summary:
    'createQuickdraw writes data-qd-theme on the board container. A frame and a badge around the board are styled purely from that attribute in CSS, so they change color the moment setTheme runs, or the board menu switches the theme.',
  section: 'Themes, colors & grids',
  tags: ['data-qd-theme', 'setTheme', "editor.on('theme')", 'createQuickdraw'],
  docs: ['repo/apps/docs/content/theming.mdx', 'repo/packages/core/src/index.js', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
