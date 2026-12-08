// quickdraw example: Record Anatomy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Record Anatomy',
  summary:
    'The board holds one record of each shape type: draw, highlight, geo, arrow, line, text, note and image. Each is selected in turn while the readout prints its JSON from store.get, and the image record shows the asset record it points at.',
  section: 'The data model',
  tags: ['store.get', 'store.asset', 'ShapeRecord', 'AssetRecord', 'setSelection'],
  docs: ['repo/apps/docs/content/data-model.mdx', 'repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
