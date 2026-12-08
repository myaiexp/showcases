// quickdraw example: History Buttons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'History Buttons',
  summary:
    'Two undo and redo buttons of our own, disabled and enabled from store.canUndo and store.canRedo. store.listenHistory keeps them current, including at the end of a stroke, which emits no document diff of its own.',
  section: 'Headless & custom UI',
  tags: ['store.undo', 'store.redo', 'canUndo', 'canRedo', 'listenHistory'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
