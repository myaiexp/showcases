// quickdraw example: renderScene
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'renderScene',
  summary:
    'editor.renderScene paints the document into any canvas at any camera. An inset canvas calls it every frame at three times the zoom, centered on the pointer, so it shows the live ink being laid down, picture in picture.',
  section: 'Engine exports',
  tags: ['renderScene', 'Camera', 'screenToPage', 'devicePixelRatio'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
