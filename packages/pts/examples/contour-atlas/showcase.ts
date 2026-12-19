// pts showcase: Contour atlas
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Contour atlas',
  summary:
    'A printed topographic sheet over terrain you can sculpt: drag to raise or dig, move the sea, and the contours, tint, labels and spot heights are redrawn.',
  tags: ['Noise', 'Curve.catmullRom', 'Img.blank', 'Img.updatePixels', 'Typography.textWidthEstimator', 'Color.oklch', 'CanvasForm.image', 'space.bindMouse', 'Float32Array'],
  docs: [
    'repo/guide/md/_0900_Image.md',
    'repo/guide/md/_0600_Typography.md',
    'repo/guide/md/_0500_Space.md',
    'repo/docs.md',
    'repo/src/Create.ts',
    'repo/src/Image.ts',
    'repo/src/Op.ts',
    'repo/src/Typography.ts',
    'repo/src/Color.ts',
    'repo/src/Canvas.ts',
  ],
  added: '2026-12-19',
});
