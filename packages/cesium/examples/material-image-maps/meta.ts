// cesium example: Image, diffuse and alpha maps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image, diffuse and alpha maps',
  summary:
    'Image, DiffuseMap and AlphaMap materials fed with canvases painted in code: repeat tiles the picture, channels picks colour channels, and an AlphaMap opens a soft hole in a solid colour.',
  section: 'Materials',
  tags: ['Image', 'DiffuseMap', 'AlphaMap', 'repeat', 'channels', 'materials'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
