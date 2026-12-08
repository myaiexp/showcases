// quickdraw example: Toggle the Toolbar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Toggle the Toolbar',
  summary:
    'The stock toolbar is hidden and shown while the board runs with ui.setHidden, and ui.setOptions adds or removes the theme and grid switches in its board menu. The board keeps taking ink whether the toolbar shows or not.',
  section: 'Headless & custom UI',
  tags: ['ui.setHidden', 'ui.setOptions', 'themeToggle', 'gridControl', 'hideUi'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/apps/docs/content/core.mdx', 'repo/packages/core/src/ui.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
