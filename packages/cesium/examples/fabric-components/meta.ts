// cesium example: Fabric components
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fabric components',
  summary:
    'Materials written as GLSL snippets in the components of a Fabric object: texture coordinates as colour, a Color material of our own with pulse and emission, and a scrolling image uniform.',
  section: 'Materials',
  tags: ['Fabric', 'components', 'uniforms', 'materialInput.st', 'new Material'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
