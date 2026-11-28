// cesium example: Rim lighting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rim lighting',
  summary:
    'RimLighting on three spheres: a glowing silhouette whose rimColor cycles through hues and whose width pulses, drawn with MaterialAppearance.',
  section: 'Materials',
  tags: ['Material.fromType', 'RimLighting', 'rimColor', 'MaterialAppearance'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Scene/MaterialAppearance.js',
    'repo/packages/core/Source/EllipsoidGeometry.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/JulianDate.js',
    'repo/packages/engine/Source/Core/Transforms.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
