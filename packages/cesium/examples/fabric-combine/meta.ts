// cesium example: Combining materials
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Combining materials',
  summary:
    'A Fabric type assembled from Stripe and Checkerboard sub-materials through the materials property, mixed by a uniform, then created again from its type name with other sub-material uniforms.',
  section: 'Materials',
  tags: ['Fabric', 'materials', 'Material.fromType', 'type', 'components'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
