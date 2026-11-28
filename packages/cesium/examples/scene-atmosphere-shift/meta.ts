// cesium example: Tinting the atmosphere
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tinting the atmosphere',
  summary:
    'hueShift, saturationShift and brightnessShift on scene.skyAtmosphere and the matching atmosphere shifts on the globe recolour the limb and the ground haze; showGroundAtmosphere turns the haze off.',
  section: 'Scene and lighting',
  tags: ['SkyAtmosphere.hueShift', 'Globe.atmosphereHueShift', 'brightnessShift', 'showGroundAtmosphere'],
  docs: [
    'repo/packages/engine/Source/Scene/SkyAtmosphere.js',
    'repo/packages/engine/Source/Scene/Globe.js',
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/core/Source/HeadingPitchRange.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
