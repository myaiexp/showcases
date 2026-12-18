// cesium example: Clouds over the ridges at sunset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clouds over the ridges at sunset',
  summary:
    'A CloudCollection of cumulus clouds, each with its own scale, maximum size and slice, drifting east over computed ridges while a low evening sun lights the terrain.',
  section: 'Highlights',
  tags: ['CloudCollection', 'CumulusCloud', 'CumulusCloud.slice', 'CumulusCloud.maximumSize', 'Globe.enableLighting', 'Camera.lookAt'],
  docs: [
    'repo/packages/engine/Source/Scene/CloudCollection.js',
    'repo/packages/engine/Source/Scene/CumulusCloud.js',
    'repo/packages/engine/Source/Scene/Globe.js',
    'repo/packages/engine/Source/Scene/Camera.js',
    'repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js',
    'repo/packages/engine/Source/Scene/createElevationBandMaterial.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
