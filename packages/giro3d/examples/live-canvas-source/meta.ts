// giro3d example: Live canvas source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live canvas source',
  summary: 'A canvas texture is repainted ten times a second and ImageSource.update makes the layer redraw it.',
  section: 'Image Sources',
  tags: ['ImageSource.update', 'StaticImageSource', 'CanvasTexture'],
  docs: ['repo/src/sources/ImageSource.ts', 'repo/src/sources/StaticImageSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
