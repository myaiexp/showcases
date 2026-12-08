// pts example: Pattern Fill
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pattern Fill',
  summary:
    'img.pattern(\'repeat\') turns a painted picture into a CanvasPattern that fills a rectangle and a hexagon. A Mat\'s domMatrix rotates and scales the pattern through setTransform.',
  section: 'Image',
  tags: ['Img.pattern', 'Img.scaledMatrix', 'Mat.domMatrix', 'Mat.rotate2D', 'Mat.scale2D', 'CanvasForm.fill'],
  docs: ['repo/docs.md', 'repo/guide/md/_0900_Image.md', 'repo/src/Image.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
