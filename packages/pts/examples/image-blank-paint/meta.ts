// pts example: Painting On A Blank Img
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Painting On A Blank Img',
  summary:
    'Img.blank creates an editable image the size of the canvas. Brush strokes from the pointer are drawn onto it with img.getForm() and the Img itself is drawn with form.image each frame, so the paint stays.',
  section: 'Image',
  tags: ['Img.blank', 'Img.getForm', 'CanvasForm.image', 'CanvasForm.line'],
  docs: ['repo/docs.md', 'repo/guide/md/_0900_Image.md', 'repo/src/Image.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
