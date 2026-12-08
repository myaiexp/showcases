// quickdraw example: Selection API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Selection API',
  summary:
    'setSelection, selectAll, duplicateSelection, bringToFront, sendToBack and deleteSelection act on the selected shapes, and selectionBounds() sizes a dashed DOM box drawn around them. The buttons are ours; the stock toolbar is hidden.',
  section: 'Headless & custom UI',
  tags: ['setSelection', 'selectionBounds', 'duplicateSelection', 'bringToFront', 'sendToBack', 'deleteSelection'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
