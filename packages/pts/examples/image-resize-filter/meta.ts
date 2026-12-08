// pts example: Resize And Filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resize And Filter',
  summary:
    'Four editable Imgs load the same picture: one untouched, one shrunk with resize, one blurred with filter and one in high-contrast grayscale. Sliders reload and reapply the edits.',
  section: 'Image',
  tags: ['Img.resize', 'Img.filter', 'Img.canvasSize', 'Img.current', 'CanvasForm.image'],
  docs: ['repo/docs.md', 'repo/guide/md/_0900_Image.md', 'repo/src/Image.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
