// pts example: Crop Window
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crop Window',
  summary:
    'A window follows the pointer over a dimmed picture. Img.crop cuts that rectangle out as ImageData and form.imageData paints it bright at the same spot.',
  section: 'Image',
  tags: ['Img.crop', 'CanvasForm.imageData', 'CanvasForm.image', 'Rectangle.fromCenter', 'Group.toBound'],
  docs: ['repo/docs.md', 'repo/guide/md/_0900_Image.md', 'repo/src/Image.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
