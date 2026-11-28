// cesium example: Fabric source: rippling rings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fabric source: rippling rings',
  summary:
    'A Fabric material given as full GLSL source, a czm_getMaterial that draws rings from a moving centre using time, centre and colour uniforms, with the ring count on a slider.',
  section: 'Materials',
  tags: ['Fabric', 'source', 'czm_getMaterial', 'czm_materialInput', 'uniforms'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
