// cesium example: Procedural textures
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedural textures',
  summary:
    'The four built-in procedural materials side by side, Checkerboard, Stripe, Dot and Grid, each with a uniform (repeat, offset, lineOffset) changed every frame.',
  section: 'Materials',
  tags: ['Material.fromType', 'Checkerboard', 'Stripe', 'Dot', 'Grid', 'uniforms'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/core/Source/RectangleGeometry.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
