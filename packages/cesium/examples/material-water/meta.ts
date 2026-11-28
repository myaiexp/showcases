// cesium example: Water material
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Water material',
  summary:
    'The built-in Water material with the normal map shipped in Cesium\'s assets: frequency, amplitude, animationSpeed and specularIntensity change the wave pattern.',
  section: 'Materials',
  tags: ['Material.fromType', 'Water', 'normalMap', 'frequency', 'amplitude', 'buildModuleUrl'],
  docs: [
    'repo/Documentation/FabricGuide/README.md',
    'repo/packages/engine/Source/Scene/Material.js',
    'repo/packages/engine/Source/Core/buildModuleUrl.js',
    'repo/packages/engine/Source/Scene/EllipsoidSurfaceAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
