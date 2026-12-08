// quickdraw example: Custom Toolbar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Toolbar',
  summary:
    'The stock toolbar is switched off with hideUi and replaced by nine buttons of our own. Each calls editor.setTool, and editor.on("tool") keeps the lit button honest, even when a shortcut key or a finished shape changes the tool.',
  section: 'Headless & custom UI',
  tags: ['hideUi', 'setTool', "editor.on('tool')"],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
