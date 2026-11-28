// cesium example: Lens flare
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lens flare',
  summary:
    'createLensFlareStage with Cesium\'s own dirt and star-burst textures: intensity, ghostDispersal, haloWidth and dirtAmount shape the flare the sun throws as the camera turns.',
  section: 'Post-processing',
  tags: ['PostProcessStageLibrary.createLensFlareStage', 'dirtTexture', 'starTexture', 'ghostDispersal', 'haloWidth'],
  docs: [
    'repo/packages/engine/Source/Scene/PostProcessStageLibrary.js',
    'repo/packages/engine/Source/Scene/PostProcessStage.js',
    'repo/packages/engine/Source/Core/buildModuleUrl.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/JulianDate.js',
    'repo/packages/core/Source/Math.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
