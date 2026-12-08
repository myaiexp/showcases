// quickdraw example: Immutable Records
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Immutable Records',
  summary:
    'store.update replaces a record with a new object. A second board that draws the object we kept stays exactly as it was while the live board moves and recolors, and the readout compares the two references and their props.',
  section: 'The data model',
  tags: ['store.update', 'store.get', 'ShapeRecord', 'identity'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/src/store.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
