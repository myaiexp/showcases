// cesium example: A radar sweep in Fabric
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A radar sweep in Fabric',
  summary:
    'A custom material written as full czm_getMaterial GLSL source with a sweep uniform driven from JavaScript each frame, drawn on an ellipse primitive, and contacts whose colour callbacks flash as the beam passes.',
  section: 'Highlights',
  tags: ['Material', 'Fabric source', 'Material.uniforms', 'MaterialAppearance', 'EllipseGeometry', 'Primitive', 'CallbackProperty'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/MaterialAppearance.js',
    'repo/packages/core/Source/EllipseGeometry.js',
    'repo/packages/engine/Source/Scene/Primitive.js',
    'repo/packages/engine/Source/DataSources/CallbackProperty.js',
    'repo/packages/core/Source/HeadingPitchRange.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
